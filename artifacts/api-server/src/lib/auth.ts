import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import type { Request, Response, NextFunction } from "express";
import { db } from "@workspace/db";
import { usersTable, refreshTokensTable } from "@workspace/db";
import { eq, and, gt } from "drizzle-orm";
import { logger } from "./logger";


const JWT_SECRET = process.env.SESSION_SECRET ?? "velora-jwt-secret-fallback";
const JWT_EXPIRY = "15m";
const REFRESH_EXPIRY_DAYS = 30;

export interface JwtPayload {
  userId: number;
  role: string;
  email: string;
}

export function signAccessToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRY });
}

export function signRefreshToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: `${REFRESH_EXPIRY_DAYS}d` });
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function storeRefreshToken(userId: number, token: string): Promise<void> {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + REFRESH_EXPIRY_DAYS);
  await db.insert(refreshTokensTable).values({ userId, token, expiresAt });
}

export async function invalidateRefreshToken(token: string): Promise<void> {
  await db.delete(refreshTokensTable).where(eq(refreshTokensTable.token, token));
}

export async function validateRefreshToken(token: string): Promise<number | null> {
  const [row] = await db
    .select()
    .from(refreshTokensTable)
    .where(and(eq(refreshTokensTable.token, token), gt(refreshTokensTable.expiresAt, new Date())));
  return row ? row.userId : null;
}

export interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    role: string;
    email: string;
  };
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: "Invalid or expired token" });
    return;
  }
  req.user = { id: payload.userId, role: payload.role, email: payload.email };
  next();
}

export function requireRole(...roles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    next();
  };
}

export function generateVerifyToken(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export async function createNotification(userId: number, title: string, body: string, type: "rfq" | "quotation" | "order" | "invoice" | "message" | "system" | "review", relatedType?: string, relatedId?: number): Promise<void> {
  try {
    const { notificationsTable } = await import("@workspace/db");
    await db.insert(notificationsTable).values({ userId, title, body, type, relatedType: relatedType ?? null, relatedId: relatedId ?? null });
  } catch (err) {
    logger.error({ err }, "Failed to create notification");
  }
}
