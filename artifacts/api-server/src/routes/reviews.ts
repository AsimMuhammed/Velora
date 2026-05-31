import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, reviewsTable, usersTable, companiesTable } from "@workspace/db";
import { requireAuth, type AuthenticatedRequest } from "../lib/auth";
import { CreateReviewBody, UpdateReviewBody } from "@workspace/api-zod";

const router = Router();

async function formatReview(r: typeof reviewsTable.$inferSelect) {
  const [reviewer] = await db.select().from(usersTable).where(eq(usersTable.id, r.reviewerId));
  return {
    id: r.id,
    reviewerId: r.reviewerId,
    reviewerName: reviewer ? `${reviewer.firstName} ${reviewer.lastName}` : null,
    reviewerAvatar: reviewer?.avatarUrl ?? null,
    companyId: r.companyId ?? null,
    productId: r.productId ?? null,
    orderId: r.orderId ?? null,
    rating: r.rating,
    title: r.title ?? null,
    body: r.body ?? null,
    createdAt: r.createdAt,
  };
}

router.get("/reviews", async (req, res): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const companyId = req.query.companyId ? parseInt(req.query.companyId as string) : undefined;
  const productId = req.query.productId ? parseInt(req.query.productId as string) : undefined;

  let reviews = await db.select().from(reviewsTable);
  if (companyId) reviews = reviews.filter(r => r.companyId === companyId);
  if (productId) reviews = reviews.filter(r => r.productId === productId);

  const total = reviews.length;
  const data = await Promise.all(reviews.slice((page - 1) * limit, page * limit).map(formatReview));
  res.json({ data, total, page, limit });
});

router.post("/reviews", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = CreateReviewBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [review] = await db.insert(reviewsTable).values({
    ...parsed.data,
    reviewerId: req.user!.id,
  }).returning();

  if (parsed.data.companyId) {
    const allReviews = await db.select().from(reviewsTable).where(eq(reviewsTable.companyId, parsed.data.companyId));
    const avg = allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length;
    await db.update(companiesTable).set({ rating: String(avg), reviewCount: allReviews.length }).where(eq(companiesTable.id, parsed.data.companyId));
  }

  res.status(201).json(await formatReview(review));
});

router.patch("/reviews/:id", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const parsed = UpdateReviewBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [review] = await db.update(reviewsTable).set(parsed.data).where(eq(reviewsTable.id, id)).returning();
  if (!review) { res.status(404).json({ error: "Review not found" }); return; }
  res.json(await formatReview(review));
});

router.delete("/reviews/:id", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  await db.delete(reviewsTable).where(eq(reviewsTable.id, id));
  res.sendStatus(204);
});

export default router;
