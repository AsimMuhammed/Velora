import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, productsTable, companiesTable } from "@workspace/db";
import { requireAuth, type AuthenticatedRequest } from "../lib/auth";
import { CreateProductBody, UpdateProductBody } from "@workspace/api-zod";

const router = Router();

function formatProduct(p: typeof productsTable.$inferSelect, companyName?: string | null) {
  return {
    id: p.id,
    name: p.name,
    description: p.description ?? null,
    sku: p.sku ?? null,
    price: p.price ? parseFloat(p.price) : null,
    minOrderQty: p.minOrderQty,
    unit: p.unit,
    categoryId: p.categoryId ?? null,
    companyId: p.companyId,
    companyName: companyName ?? null,
    images: p.images,
    tags: p.tags,
    featured: p.featured,
    status: p.status,
    stock: p.stock ?? null,
    createdAt: p.createdAt,
  };
}

router.get("/products/my", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;

  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.ownerId, req.user!.id));
  if (!company) { res.json({ data: [], total: 0, page, limit }); return; }

  const products = await db.select().from(productsTable).where(eq(productsTable.companyId, company.id));
  const total = products.length;
  const data = products.slice((page - 1) * limit, page * limit).map(p => formatProduct(p, company.name));
  res.json({ data, total, page, limit });
});

router.get("/products", async (req, res): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const categoryId = req.query.categoryId ? parseInt(req.query.categoryId as string) : undefined;
  const companyId = req.query.companyId ? parseInt(req.query.companyId as string) : undefined;
  const search = req.query.search as string | undefined;
  const minPrice = req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined;
  const maxPrice = req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined;
  const featured = req.query.featured as string | undefined;

  const companies = await db.select().from(companiesTable);
  const companyMap = new Map(companies.map(c => [c.id, c.name]));

  let products = await db.select().from(productsTable);
  if (categoryId) products = products.filter(p => p.categoryId === categoryId);
  if (companyId) products = products.filter(p => p.companyId === companyId);
  if (search) { const s = search.toLowerCase(); products = products.filter(p => p.name.toLowerCase().includes(s)); }
  if (minPrice !== undefined) products = products.filter(p => p.price != null && parseFloat(p.price) >= minPrice);
  if (maxPrice !== undefined) products = products.filter(p => p.price != null && parseFloat(p.price) <= maxPrice);
  if (featured !== undefined) products = products.filter(p => p.featured === (featured === "true"));
  products = products.filter(p => p.status === "active");

  const total = products.length;
  const data = products.slice((page - 1) * limit, page * limit).map(p => formatProduct(p, companyMap.get(p.companyId)));
  res.json({ data, total, page, limit });
});

router.post("/products", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.ownerId, req.user!.id));
  if (!company) { res.status(400).json({ error: "You must have a company profile to add products" }); return; }

  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [product] = await db.insert(productsTable).values({
    ...parsed.data,
    companyId: company.id,
    price: parsed.data.price != null ? String(parsed.data.price) : null,
  }).returning();

  await db.update(companiesTable).set({ productCount: company.productCount + 1 }).where(eq(companiesTable.id, company.id));
  res.status(201).json(formatProduct(product, company.name));
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, product.companyId));
  res.json(formatProduct(product, company?.name));
});

router.patch("/products/:id", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const parsed = UpdateProductBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [existing] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!existing) { res.status(404).json({ error: "Product not found" }); return; }

  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.ownerId, req.user!.id));
  if (!company || (existing.companyId !== company.id && req.user!.role !== "admin")) {
    res.status(403).json({ error: "Forbidden" }); return;
  }

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.price !== undefined) updateData.price = parsed.data.price != null ? String(parsed.data.price) : null;

  const [product] = await db.update(productsTable).set(updateData).where(eq(productsTable.id, id)).returning();
  res.json(formatProduct(product, company.name));
});

router.delete("/products/:id", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  await db.delete(productsTable).where(eq(productsTable.id, id));
  res.sendStatus(204);
});

export default router;
