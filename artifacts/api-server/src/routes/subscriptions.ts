import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, subscriptionPlansTable, subscriptionsTable } from "@workspace/db";
import { requireAuth, requireRole, type AuthenticatedRequest } from "../lib/auth";
import { CreateSubscriptionPlanBody, CreateSubscriptionBody } from "@workspace/api-zod";

const router = Router();

function formatPlan(p: typeof subscriptionPlansTable.$inferSelect) {
  return {
    id: p.id,
    name: p.name,
    description: p.description ?? null,
    price: parseFloat(p.price as string),
    billingPeriod: p.billingPeriod,
    targetRole: p.targetRole,
    features: p.features,
    active: p.active,
    maxProducts: p.maxProducts ?? null,
    maxRfqs: p.maxRfqs ?? null,
  };
}

function formatSubscription(s: typeof subscriptionsTable.$inferSelect, planName?: string | null) {
  return {
    id: s.id,
    userId: s.userId,
    planId: s.planId,
    planName: planName ?? null,
    status: s.status,
    startDate: s.startDate,
    endDate: s.endDate ?? null,
    cancelledAt: s.cancelledAt ?? null,
    createdAt: s.createdAt,
  };
}

router.get("/subscription-plans", async (_req, res): Promise<void> => {
  const plans = await db.select().from(subscriptionPlansTable).where(eq(subscriptionPlansTable.active, true));
  res.json(plans.map(formatPlan));
});

router.post("/subscription-plans", requireAuth, requireRole("admin"), async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = CreateSubscriptionPlanBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [plan] = await db.insert(subscriptionPlansTable).values({
    ...parsed.data,
    price: String(parsed.data.price),
    billingPeriod: parsed.data.billingPeriod as "monthly" | "yearly",
    targetRole: parsed.data.targetRole as "buyer" | "supplier" | "merchant",
  }).returning();
  res.status(201).json(formatPlan(plan));
});

router.get("/subscriptions", requireAuth, requireRole("admin"), async (req: AuthenticatedRequest, res): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const status = req.query.status as string | undefined;

  let subs = await db.select().from(subscriptionsTable);
  if (status) subs = subs.filter(s => s.status === status);

  const plans = await db.select().from(subscriptionPlansTable);
  const planMap = new Map(plans.map(p => [p.id, p.name]));

  const total = subs.length;
  const data = subs.slice((page - 1) * limit, page * limit).map(s => formatSubscription(s, planMap.get(s.planId)));
  res.json({ data, total, page, limit });
});

router.get("/subscriptions/me", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const [sub] = await db.select().from(subscriptionsTable).where(eq(subscriptionsTable.userId, req.user!.id));
  if (!sub) { res.status(404).json({ error: "No active subscription" }); return; }
  const [plan] = await db.select().from(subscriptionPlansTable).where(eq(subscriptionPlansTable.id, sub.planId));
  res.json(formatSubscription(sub, plan?.name));
});

router.post("/subscriptions", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = CreateSubscriptionBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [plan] = await db.select().from(subscriptionPlansTable).where(eq(subscriptionPlansTable.id, parsed.data.planId));
  if (!plan) { res.status(404).json({ error: "Plan not found" }); return; }

  const endDate = new Date();
  endDate.setMonth(endDate.getMonth() + (plan.billingPeriod === "yearly" ? 12 : 1));

  const [sub] = await db.insert(subscriptionsTable).values({
    userId: req.user!.id,
    planId: parsed.data.planId,
    endDate,
  }).returning();

  res.status(201).json(formatSubscription(sub, plan.name));
});

router.patch("/subscriptions/:id/cancel", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [sub] = await db.update(subscriptionsTable)
    .set({ status: "cancelled", cancelledAt: new Date() })
    .where(eq(subscriptionsTable.id, id))
    .returning();
  if (!sub) { res.status(404).json({ error: "Subscription not found" }); return; }

  const [plan] = await db.select().from(subscriptionPlansTable).where(eq(subscriptionPlansTable.id, sub.planId));
  res.json(formatSubscription(sub, plan?.name));
});

export default router;
