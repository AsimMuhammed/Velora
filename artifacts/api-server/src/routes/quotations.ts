import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, quotationsTable, rfqsTable, companiesTable, usersTable } from "@workspace/db";
import { requireAuth, type AuthenticatedRequest, createNotification } from "../lib/auth";
import { CreateQuotationBody, UpdateQuotationBody } from "@workspace/api-zod";

const router = Router();

async function formatQuotation(q: typeof quotationsTable.$inferSelect) {
  const [supplier] = await db.select().from(companiesTable).where(eq(companiesTable.ownerId, q.supplierId));
  return {
    id: q.id,
    rfqId: q.rfqId,
    supplierId: q.supplierId,
    supplierName: supplier?.name ?? null,
    supplierLogo: supplier?.logo ?? null,
    price: q.price ? parseFloat(q.price) : null,
    currency: q.currency,
    quantity: q.quantity ?? null,
    unit: q.unit ?? null,
    deliveryDays: q.deliveryDays ?? null,
    validUntil: q.validUntil ?? null,
    notes: q.notes ?? null,
    status: q.status,
    attachments: q.attachments,
    createdAt: q.createdAt,
  };
}

router.get("/rfqs/:rfqId/quotations", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.rfqId) ? req.params.rfqId[0] : req.params.rfqId;
  const rfqId = parseInt(raw, 10);
  if (isNaN(rfqId)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const quotations = await db.select().from(quotationsTable).where(eq(quotationsTable.rfqId, rfqId));
  const data = await Promise.all(quotations.map(formatQuotation));
  res.json(data);
});

router.get("/quotations", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const rfqId = req.query.rfqId ? parseInt(req.query.rfqId as string) : undefined;
  const status = req.query.status as string | undefined;

  let quotations = await db.select().from(quotationsTable);

  if (req.user!.role === "supplier") {
    quotations = quotations.filter(q => q.supplierId === req.user!.id);
  }
  if (rfqId) quotations = quotations.filter(q => q.rfqId === rfqId);
  if (status) quotations = quotations.filter(q => q.status === status);

  const total = quotations.length;
  const page_q = quotations.slice((page - 1) * limit, page * limit);
  const data = await Promise.all(page_q.map(formatQuotation));
  res.json({ data, total, page, limit });
});

router.post("/quotations", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = CreateQuotationBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [quotation] = await db.insert(quotationsTable).values({
    ...parsed.data,
    supplierId: req.user!.id,
    price: parsed.data.price != null ? String(parsed.data.price) : null,
    validUntil: parsed.data.validUntil ? new Date(parsed.data.validUntil) : null,
  }).returning();

  await db.update(rfqsTable)
    .set({ quotationCount: (await db.select().from(quotationsTable).where(eq(quotationsTable.rfqId, parsed.data.rfqId))).length })
    .where(eq(rfqsTable.id, parsed.data.rfqId));

  const [rfq] = await db.select().from(rfqsTable).where(eq(rfqsTable.id, parsed.data.rfqId));
  if (rfq) {
    await createNotification(rfq.buyerId, "New Quotation Received", `A supplier has submitted a quotation for your RFQ: ${rfq.title}`, "quotation", "quotation", quotation.id);
  }

  res.status(201).json(await formatQuotation(quotation));
});

router.get("/quotations/:id", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [quotation] = await db.select().from(quotationsTable).where(eq(quotationsTable.id, id));
  if (!quotation) { res.status(404).json({ error: "Quotation not found" }); return; }
  res.json(await formatQuotation(quotation));
});

router.patch("/quotations/:id", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const parsed = UpdateQuotationBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.price !== undefined) updateData.price = parsed.data.price != null ? String(parsed.data.price) : null;
  if (parsed.data.validUntil !== undefined) updateData.validUntil = parsed.data.validUntil ? new Date(parsed.data.validUntil) : null;

  const [quotation] = await db.update(quotationsTable).set(updateData).where(eq(quotationsTable.id, id)).returning();
  if (!quotation) { res.status(404).json({ error: "Quotation not found" }); return; }
  res.json(await formatQuotation(quotation));
});

router.patch("/quotations/:id/accept", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [quotation] = await db.update(quotationsTable).set({ status: "accepted" }).where(eq(quotationsTable.id, id)).returning();
  if (!quotation) { res.status(404).json({ error: "Quotation not found" }); return; }
  await createNotification(quotation.supplierId, "Quotation Accepted", "Your quotation has been accepted by the buyer.", "quotation", "quotation", id);
  res.json(await formatQuotation(quotation));
});

router.patch("/quotations/:id/reject", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [quotation] = await db.update(quotationsTable).set({ status: "rejected" }).where(eq(quotationsTable.id, id)).returning();
  if (!quotation) { res.status(404).json({ error: "Quotation not found" }); return; }
  res.json(await formatQuotation(quotation));
});

export default router;
