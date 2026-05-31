import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, ordersTable, invoicesTable, usersTable, companiesTable } from "@workspace/db";
import { requireAuth, type AuthenticatedRequest, createNotification } from "../lib/auth";
import { CreateOrderBody, UpdateOrderBody, CreateInvoiceBody, UpdateInvoiceBody } from "@workspace/api-zod";

const router = Router();

let orderCounter = 1000;
let invoiceCounter = 1000;

function genOrderNumber() { return `ORD-${++orderCounter}`; }
function genInvoiceNumber() { return `INV-${++invoiceCounter}`; }

async function formatOrder(o: typeof ordersTable.$inferSelect) {
  const [buyer] = await db.select().from(usersTable).where(eq(usersTable.id, o.buyerId));
  const [supplierCompany] = await db.select().from(companiesTable).where(eq(companiesTable.id, o.supplierId));
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    buyerId: o.buyerId,
    buyerName: buyer ? `${buyer.firstName} ${buyer.lastName}` : null,
    supplierId: o.supplierId,
    supplierName: supplierCompany?.name ?? null,
    quotationId: o.quotationId ?? null,
    items: Array.isArray(o.items) ? o.items : [],
    subtotal: parseFloat(o.subtotal as string),
    tax: parseFloat(o.tax as string),
    total: parseFloat(o.total as string),
    currency: o.currency,
    status: o.status,
    deliveryAddress: o.deliveryAddress ?? null,
    notes: o.notes ?? null,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt ?? null,
  };
}

async function formatInvoice(inv: typeof invoicesTable.$inferSelect) {
  return {
    id: inv.id,
    orderId: inv.orderId,
    invoiceNumber: inv.invoiceNumber,
    issuedById: inv.issuedById,
    issuedToId: inv.issuedToId,
    status: inv.status,
    subtotal: parseFloat(inv.subtotal as string),
    tax: parseFloat(inv.tax as string),
    total: parseFloat(inv.total as string),
    currency: inv.currency,
    dueDate: inv.dueDate ?? null,
    paidAt: inv.paidAt ?? null,
    notes: inv.notes ?? null,
    createdAt: inv.createdAt,
  };
}

router.get("/orders", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const status = req.query.status as string | undefined;

  let orders = await db.select().from(ordersTable);

  if (req.user!.role === "buyer") orders = orders.filter(o => o.buyerId === req.user!.id);
  else if (req.user!.role === "supplier" || req.user!.role === "merchant") {
    const [company] = await db.select().from(companiesTable).where(eq(companiesTable.ownerId, req.user!.id));
    if (company) orders = orders.filter(o => o.supplierId === company.id);
    else orders = [];
  }
  if (status) orders = orders.filter(o => o.status === status);

  const total = orders.length;
  const page_o = orders.slice((page - 1) * limit, page * limit);
  const data = await Promise.all(page_o.map(formatOrder));
  res.json({ data, total, page, limit });
});

router.post("/orders", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const items = parsed.data.items;
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const tax = 0;
  const total = subtotal + tax;

  const [order] = await db.insert(ordersTable).values({
    orderNumber: genOrderNumber(),
    buyerId: req.user!.id,
    supplierId: parsed.data.supplierId,
    quotationId: parsed.data.quotationId ?? null,
    items: items as unknown as Record<string, unknown>[],
    subtotal: String(subtotal),
    tax: String(tax),
    total: String(total),
    currency: parsed.data.currency ?? "USD",
    deliveryAddress: parsed.data.deliveryAddress ?? null,
    notes: parsed.data.notes ?? null,
  }).returning();

  await createNotification(parsed.data.supplierId, "New Order Received", `You have received a new order #${order.orderNumber}`, "order", "order", order.id);

  res.status(201).json(await formatOrder(order));
});

router.get("/orders/:id", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }
  res.json(await formatOrder(order));
});

router.patch("/orders/:id", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const parsed = UpdateOrderBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [order] = await db.update(ordersTable).set(parsed.data).where(eq(ordersTable.id, id)).returning();
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }
  res.json(await formatOrder(order));
});

router.patch("/orders/:id/cancel", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [order] = await db.update(ordersTable).set({ status: "cancelled" }).where(eq(ordersTable.id, id)).returning();
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }
  res.json(await formatOrder(order));
});

// Invoices
router.get("/invoices", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const status = req.query.status as string | undefined;

  let invoices = await db.select().from(invoicesTable);
  invoices = invoices.filter(i => i.issuedById === req.user!.id || i.issuedToId === req.user!.id);
  if (status) invoices = invoices.filter(i => i.status === status);

  const total = invoices.length;
  const data = await Promise.all(invoices.slice((page - 1) * limit, page * limit).map(formatInvoice));
  res.json({ data, total, page, limit });
});

router.post("/invoices", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = CreateInvoiceBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, parsed.data.orderId));
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }

  const tax = parsed.data.tax ?? 0;
  const subtotal = parseFloat(order.subtotal as string);
  const total = subtotal + tax;

  const [invoice] = await db.insert(invoicesTable).values({
    orderId: parsed.data.orderId,
    invoiceNumber: genInvoiceNumber(),
    issuedById: req.user!.id,
    issuedToId: parsed.data.issuedToId,
    subtotal: String(subtotal),
    tax: String(tax),
    total: String(total),
    dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
    notes: parsed.data.notes ?? null,
  }).returning();

  res.status(201).json(await formatInvoice(invoice));
});

router.get("/invoices/:id", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [invoice] = await db.select().from(invoicesTable).where(eq(invoicesTable.id, id));
  if (!invoice) { res.status(404).json({ error: "Invoice not found" }); return; }
  res.json(await formatInvoice(invoice));
});

router.patch("/invoices/:id", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const parsed = UpdateInvoiceBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.dueDate !== undefined) updateData.dueDate = parsed.data.dueDate ? new Date(parsed.data.dueDate) : null;

  const [invoice] = await db.update(invoicesTable).set(updateData).where(eq(invoicesTable.id, id)).returning();
  if (!invoice) { res.status(404).json({ error: "Invoice not found" }); return; }
  res.json(await formatInvoice(invoice));
});

export default router;
