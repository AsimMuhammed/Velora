import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, notificationsTable } from "@workspace/db";
import { requireAuth, type AuthenticatedRequest } from "../lib/auth";

const router = Router();

router.get("/notifications", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const read = req.query.read as string | undefined;

  let notifications = await db.select().from(notificationsTable).where(eq(notificationsTable.userId, req.user!.id));
  if (read !== undefined) notifications = notifications.filter(n => n.read === (read === "true"));

  notifications.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const total = notifications.length;
  const unreadCount = notifications.filter(n => !n.read).length;
  const data = notifications.slice((page - 1) * limit, page * limit);
  res.json({ data, total, unreadCount });
});

router.patch("/notifications/:id/read", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [n] = await db.update(notificationsTable).set({ read: true }).where(
    and(eq(notificationsTable.id, id), eq(notificationsTable.userId, req.user!.id))
  ).returning();
  if (!n) { res.status(404).json({ error: "Not found" }); return; }
  res.json(n);
});

router.patch("/notifications/read-all", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  await db.update(notificationsTable).set({ read: true }).where(eq(notificationsTable.userId, req.user!.id));
  res.json({ message: "All notifications marked as read" });
});

export default router;
