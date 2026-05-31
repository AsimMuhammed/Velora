import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, rfqsTable, usersTable, companiesTable, categoriesTable } from "@workspace/db";
import { requireAuth, type AuthenticatedRequest } from "../lib/auth";
import { CreateRfqBody, UpdateRfqBody } from "@workspace/api-zod";

const router = Router();

async function formatRfq(r: typeof rfqsTable.$inferSelect) {
  const [buyer] = await db.select().from(usersTable).where(eq(usersTable.id, r.buyerId));
  const [category] = r.categoryId ? await db.select().from(categoriesTable).where(eq(categoriesTable.id, r.categoryId)) : [undefined];
  return {
    id: r.id,
    title: r.title,
    description: r.description ?? null,
    buyerId: r.buyerId,
    buyerName: buyer ? `${buyer.firstName} ${buyer.lastName}` : null,
    categoryId: r.categoryId ?? null,
    categoryName: category?.name ?? null,
    quantity: r.quantity ?? null,
    unit: r.unit ?? null,
    budget: r.budget ? parseFloat(r.budget) : null,
    currency: r.currency,
    deadline: r.deadline ?? null,
    deliveryLocation: r.deliveryLocation ?? null,
    status: r.status,
    quotationCount: r.quotationCount,
    attachments: r.attachments,
    createdAt: r.createdAt,
  };
}

router.get("/rfqs/open", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const categoryId = req.query.categoryId ? parseInt(req.query.categoryId as string) : undefined;

  let rfqs = await db.select().from(rfqsTable).where(eq(rfqsTable.status, "open"));
  if (categoryId) rfqs = rfqs.filter(r => r.categoryId === categoryId);

  const total = rfqs.length;
  const page_rfqs = rfqs.slice((page - 1) * limit, page * limit);
  const data = await Promise.all(page_rfqs.map(formatRfq));
  res.json({ data, total, page, limit });
});

router.get("/rfqs", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const status = req.query.status as string | undefined;
  const categoryId = req.query.categoryId ? parseInt(req.query.categoryId as string) : undefined;

  let allRfqs = await db.select().from(rfqsTable);

  if (req.user!.role === "buyer") {
    allRfqs = allRfqs.filter(r => r.buyerId === req.user!.id);
  }
  if (status) allRfqs = allRfqs.filter(r => r.status === status);
  if (categoryId) allRfqs = allRfqs.filter(r => r.categoryId === categoryId);

  const total = allRfqs.length;
  const page_rfqs = allRfqs.slice((page - 1) * limit, page * limit);
  const data = await Promise.all(page_rfqs.map(formatRfq));
  res.json({ data, total, page, limit });
});

router.post("/rfqs", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = CreateRfqBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [rfq] = await db.insert(rfqsTable).values({
    ...parsed.data,
    buyerId: req.user!.id,
    budget: parsed.data.budget != null ? String(parsed.data.budget) : null,
    deadline: parsed.data.deadline ? new Date(parsed.data.deadline) : null,
  }).returning();

  res.status(201).json(await formatRfq(rfq));
});

router.get("/rfqs/:id", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [rfq] = await db.select().from(rfqsTable).where(eq(rfqsTable.id, id));
  if (!rfq) { res.status(404).json({ error: "RFQ not found" }); return; }
  res.json(await formatRfq(rfq));
});

router.patch("/rfqs/:id", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const parsed = UpdateRfqBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [existing] = await db.select().from(rfqsTable).where(eq(rfqsTable.id, id));
  if (!existing) { res.status(404).json({ error: "RFQ not found" }); return; }
  if (existing.buyerId !== req.user!.id && req.user!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.budget !== undefined) updateData.budget = parsed.data.budget != null ? String(parsed.data.budget) : null;
  if (parsed.data.deadline !== undefined) updateData.deadline = parsed.data.deadline ? new Date(parsed.data.deadline) : null;

  const [rfq] = await db.update(rfqsTable).set(updateData).where(eq(rfqsTable.id, id)).returning();
  res.json(await formatRfq(rfq));
});

router.patch("/rfqs/:id/close", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [rfq] = await db.update(rfqsTable).set({ status: "closed" }).where(eq(rfqsTable.id, id)).returning();
  if (!rfq) { res.status(404).json({ error: "RFQ not found" }); return; }
  res.json(await formatRfq(rfq));
});

router.delete("/rfqs/:id", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  await db.delete(rfqsTable).where(eq(rfqsTable.id, id));
  res.sendStatus(204);
});

export default router;
