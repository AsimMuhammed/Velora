import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, categoriesTable, productsTable } from "@workspace/db";
import { requireAuth, requireRole, type AuthenticatedRequest } from "../lib/auth";
import { CreateCategoryBody, UpdateCategoryBody } from "@workspace/api-zod";

const router = Router();

function formatCategory(c: typeof categoriesTable.$inferSelect, productCount = 0) {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description ?? null,
    icon: c.icon ?? null,
    imageUrl: c.imageUrl ?? null,
    parentId: c.parentId ?? null,
    productCount,
    sortOrder: c.sortOrder,
  };
}

router.get("/categories", async (_req, res): Promise<void> => {
  const categories = await db.select().from(categoriesTable).orderBy(categoriesTable.sortOrder);
  const products = await db.select().from(productsTable);
  const counts: Record<number, number> = {};
  for (const p of products) {
    if (p.categoryId) counts[p.categoryId] = (counts[p.categoryId] || 0) + 1;
  }
  res.json(categories.map(c => formatCategory(c, counts[c.id] || 0)));
});

router.post("/categories", requireAuth, requireRole("admin"), async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = CreateCategoryBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [category] = await db.insert(categoriesTable).values(parsed.data).returning();
  res.status(201).json(formatCategory(category));
});

router.get("/categories/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [category] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, id));
  if (!category) { res.status(404).json({ error: "Category not found" }); return; }
  res.json(formatCategory(category));
});

router.patch("/categories/:id", requireAuth, requireRole("admin"), async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const parsed = UpdateCategoryBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [category] = await db.update(categoriesTable).set(parsed.data).where(eq(categoriesTable.id, id)).returning();
  if (!category) { res.status(404).json({ error: "Category not found" }); return; }
  res.json(formatCategory(category));
});

router.delete("/categories/:id", requireAuth, requireRole("admin"), async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
  res.sendStatus(204);
});

export default router;
