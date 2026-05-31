import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import {
  signAccessToken,
  signRefreshToken,
  storeRefreshToken,
  hashPassword,
  comparePassword,
  verifyToken,
  validateRefreshToken,
  invalidateRefreshToken,
  requireAuth,
  generateVerifyToken,
  type AuthenticatedRequest,
} from "../lib/auth";
import {
  RegisterBody,
  LoginBody,
  RefreshTokenBody,
  VerifyEmailBody,
  ForgotPasswordBody,
  ResetPasswordBody,
} from "@workspace/api-zod";

const router = Router();

function formatUser(u: typeof usersTable.$inferSelect) {
  return {
    id: u.id,
    email: u.email,
    firstName: u.firstName,
    lastName: u.lastName,
    role: u.role,
    status: u.status,
    emailVerified: u.emailVerified,
    phone: u.phone ?? null,
    avatarUrl: u.avatarUrl ?? null,
    companyId: u.companyId ?? null,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt ?? null,
  };
}

router.post("/auth/register", async (req, res): Promise<void> => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { email, password, firstName, lastName, role, phone } = parsed.data;

  const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }

  const passwordHash = await hashPassword(password);
  const emailVerifyToken = generateVerifyToken();

  const [user] = await db.insert(usersTable).values({
    email,
    passwordHash,
    firstName,
    lastName,
    role: role as "buyer" | "supplier" | "merchant",
    status: "active",
    emailVerified: true,
    emailVerifyToken,
    phone: phone ?? null,
  }).returning();

  const payload = { userId: user.id, role: user.role, email: user.email };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  await storeRefreshToken(user.id, refreshToken);

  res.status(201).json({ accessToken, refreshToken, user: formatUser(user) });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { email, password } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  if (user.status === "suspended") {
    res.status(403).json({ error: "Account suspended" });
    return;
  }

  const payload = { userId: user.id, role: user.role, email: user.email };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  await storeRefreshToken(user.id, refreshToken);

  res.json({ accessToken, refreshToken, user: formatUser(user) });
});

router.post("/auth/refresh", async (req, res): Promise<void> => {
  const parsed = RefreshTokenBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Missing refreshToken" });
    return;
  }

  const userId = await validateRefreshToken(parsed.data.refreshToken);
  if (!userId) {
    res.status(401).json({ error: "Invalid or expired refresh token" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) {
    res.status(401).json({ error: "User not found" });
    return;
  }

  await invalidateRefreshToken(parsed.data.refreshToken);

  const payload = { userId: user.id, role: user.role, email: user.email };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  await storeRefreshToken(user.id, refreshToken);

  res.json({ accessToken, refreshToken, user: formatUser(user) });
});

router.post("/auth/logout", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const body = req.body as { refreshToken?: string };
  if (body.refreshToken) {
    await invalidateRefreshToken(body.refreshToken);
  }
  res.sendStatus(204);
});

router.post("/auth/verify-email", async (req, res): Promise<void> => {
  const parsed = VerifyEmailBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Missing token" });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.emailVerifyToken, parsed.data.token));
  if (!user) {
    res.status(400).json({ error: "Invalid verification token" });
    return;
  }
  await db.update(usersTable).set({ emailVerified: true, emailVerifyToken: null }).where(eq(usersTable.id, user.id));
  res.json({ message: "Email verified successfully" });
});

router.post("/auth/forgot-password", async (req, res): Promise<void> => {
  const parsed = ForgotPasswordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Missing email" });
    return;
  }
  const token = generateVerifyToken();
  const expiry = new Date(Date.now() + 3600_000);
  await db.update(usersTable)
    .set({ passwordResetToken: token, passwordResetExpiry: expiry })
    .where(eq(usersTable.email, parsed.data.email));
  res.json({ message: "If that email exists, a reset link has been sent" });
});

router.post("/auth/reset-password", async (req, res): Promise<void> => {
  const parsed = ResetPasswordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Missing fields" });
    return;
  }
  const { token, password } = parsed.data;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.passwordResetToken, token));
  if (!user || !user.passwordResetExpiry || user.passwordResetExpiry < new Date()) {
    res.status(400).json({ error: "Invalid or expired reset token" });
    return;
  }
  const passwordHash = await hashPassword(password);
  await db.update(usersTable)
    .set({ passwordHash, passwordResetToken: null, passwordResetExpiry: null })
    .where(eq(usersTable.id, user.id));
  res.json({ message: "Password reset successfully" });
});

router.get("/auth/me", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id));
  if (!user) {
    res.status(401).json({ error: "User not found" });
    return;
  }
  res.json(formatUser(user));
});

export default router;
