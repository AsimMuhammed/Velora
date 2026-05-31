import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, companiesTable, savedSuppliersTable, usersTable } from "@workspace/db";
import { requireAuth, requireRole, type AuthenticatedRequest } from "../lib/auth";
import { CreateCompanyBody, UpdateCompanyBody, VerifyCompanyBody, SaveSupplierBody } from "@workspace/api-zod";

const router = Router();

function formatCompany(c: typeof companiesTable.$inferSelect) {
  return {
    id: c.id,
    name: c.name,
    type: c.type,
    ownerId: c.ownerId,
    verified: c.verified,
    verifiedAt: c.verifiedAt ?? null,
    description: c.description ?? null,
    logo: c.logo ?? null,
    website: c.website ?? null,
    phone: c.phone ?? null,
    email: c.email ?? null,
    address: c.address ?? null,
    city: c.city ?? null,
    country: c.country ?? null,
    taxId: c.taxId ?? null,
    rating: c.rating ? parseFloat(c.rating) : null,
    reviewCount: c.reviewCount,
    productCount: c.productCount,
    categories: c.categories,
    certifications: c.certifications,
    gallery: c.gallery,
    createdAt: c.createdAt,
  };
}

router.get("/companies", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const offset = (page - 1) * limit;
  const type = req.query.type as string | undefined;
  const verified = req.query.verified as string | undefined;
  const search = req.query.search as string | undefined;

  let companies = await db.select().from(companiesTable);
  if (type) companies = companies.filter(c => c.type === type);
  if (verified !== undefined) companies = companies.filter(c => c.verified === (verified === "true"));
  if (search) {
    const s = search.toLowerCase();
    companies = companies.filter(c => c.name.toLowerCase().includes(s) || (c.city ?? "").toLowerCase().includes(s));
  }

  const total = companies.length;
  const data = companies.slice(offset, offset + limit).map(formatCompany);
  res.json({ data, total, page, limit });
});

router.post("/companies", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = CreateCompanyBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [company] = await db.insert(companiesTable).values({
    ...parsed.data,
    ownerId: req.user!.id,
    type: parsed.data.type as "buyer" | "supplier" | "merchant",
  }).returning();

  await db.update(usersTable).set({ companyId: company.id }).where(eq(usersTable.id, req.user!.id));

  res.status(201).json(formatCompany(company));
});

router.get("/companies/me", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.ownerId, req.user!.id));
  if (!company) { res.status(404).json({ error: "Company not found" }); return; }
  res.json(formatCompany(company));
});

router.get("/companies/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, id));
  if (!company) { res.status(404).json({ error: "Company not found" }); return; }
  res.json(formatCompany(company));
});

router.patch("/companies/:id", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const parsed = UpdateCompanyBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [existing] = await db.select().from(companiesTable).where(eq(companiesTable.id, id));
  if (!existing) { res.status(404).json({ error: "Company not found" }); return; }
  if (existing.ownerId !== req.user!.id && req.user!.role !== "admin") {
    res.status(403).json({ error: "Forbidden" }); return;
  }

  const [company] = await db.update(companiesTable).set(parsed.data).where(eq(companiesTable.id, id)).returning();
  res.json(formatCompany(company));
});

router.patch("/companies/:id/verify", requireAuth, requireRole("admin"), async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const parsed = VerifyCompanyBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [company] = await db.update(companiesTable)
    .set({ verified: parsed.data.verified, verifiedAt: parsed.data.verified ? new Date() : null })
    .where(eq(companiesTable.id, id))
    .returning();
  if (!company) { res.status(404).json({ error: "Company not found" }); return; }
  res.json(formatCompany(company));
});

router.get("/saved-suppliers", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const saved = await db.select().from(savedSuppliersTable)
    .where(eq(savedSuppliersTable.buyerUserId, req.user!.id));
  const companyIds = saved.map(s => s.companyId);
  if (companyIds.length === 0) { res.json([]); return; }
  const companies = await db.select().from(companiesTable);
  res.json(companies.filter(c => companyIds.includes(c.id)).map(formatCompany));
});

router.post("/saved-suppliers", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = SaveSupplierBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const existing = await db.select().from(savedSuppliersTable)
    .where(and(eq(savedSuppliersTable.buyerUserId, req.user!.id), eq(savedSuppliersTable.companyId, parsed.data.companyId)));
  if (existing.length === 0) {
    await db.insert(savedSuppliersTable).values({ buyerUserId: req.user!.id, companyId: parsed.data.companyId });
  }
  res.status(201).json({ message: "Supplier saved" });
});

router.delete("/saved-suppliers/:companyId", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.companyId) ? req.params.companyId[0] : req.params.companyId;
  const companyId = parseInt(raw, 10);
  if (isNaN(companyId)) { res.status(400).json({ error: "Invalid ID" }); return; }

  await db.delete(savedSuppliersTable)
    .where(and(eq(savedSuppliersTable.buyerUserId, req.user!.id), eq(savedSuppliersTable.companyId, companyId)));
  res.sendStatus(204);
});

export default router;
