import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable, ordersTable, rfqsTable, quotationsTable, companiesTable, subscriptionsTable, categoriesTable, auditLogsTable, notificationsTable } from "@workspace/db";
import { requireAuth, requireRole, type AuthenticatedRequest } from "../lib/auth";

const router = Router();

router.get("/analytics/dashboard", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const userId = req.user!.id;
  const role = req.user!.role;

  if (role === "buyer") {
    const allOrders = await db.select().from(ordersTable).where(eq(ordersTable.buyerId, userId));
    const allRfqs = await db.select().from(rfqsTable).where(eq(rfqsTable.buyerId, userId));
    const allQuotations = await db.select().from(quotationsTable);
    const myRfqIds = allRfqs.map(r => r.id);
    const pendingQ = allQuotations.filter(q => myRfqIds.includes(q.rfqId) && q.status === "pending");

    const recentOrders = allOrders.slice(0, 5).map(o => ({
      id: o.id,
      orderNumber: o.orderNumber,
      buyerId: o.buyerId,
      buyerName: null,
      supplierId: o.supplierId,
      supplierName: null,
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
    }));

    const totalRevenue = allOrders.filter(o => o.status === "delivered").reduce((s, o) => s + parseFloat(o.total as string), 0);

    res.json({
      totalOrders: allOrders.length,
      totalRevenue,
      activeRfqs: allRfqs.filter(r => r.status === "open").length,
      pendingQuotations: pendingQ.length,
      openRfqs: allRfqs.filter(r => r.status === "open").length,
      savedSuppliers: 0,
      recentOrders,
      recentActivity: [],
    });
    return;
  }

  if (role === "supplier" || role === "merchant") {
    const [company] = await db.select().from(companiesTable).where(eq(companiesTable.ownerId, userId));
    const allOrders = company ? await db.select().from(ordersTable).where(eq(ordersTable.supplierId, company.id)) : [];
    const allQuotations = await db.select().from(quotationsTable).where(eq(quotationsTable.supplierId, userId));
    const totalRevenue = allOrders.filter(o => o.status === "delivered").reduce((s, o) => s + parseFloat(o.total as string), 0);

    res.json({
      totalOrders: allOrders.length,
      totalRevenue,
      activeRfqs: 0,
      pendingQuotations: allQuotations.filter(q => q.status === "pending").length,
      openRfqs: 0,
      savedSuppliers: 0,
      recentOrders: allOrders.slice(0, 5).map(o => ({
        id: o.id, orderNumber: o.orderNumber, buyerId: o.buyerId, buyerName: null,
        supplierId: o.supplierId, supplierName: null, quotationId: o.quotationId ?? null,
        items: [], subtotal: parseFloat(o.subtotal as string), tax: parseFloat(o.tax as string),
        total: parseFloat(o.total as string), currency: o.currency, status: o.status,
        deliveryAddress: o.deliveryAddress ?? null, notes: o.notes ?? null, createdAt: o.createdAt, updatedAt: o.updatedAt ?? null,
      })),
      recentActivity: [],
    });
    return;
  }

  res.json({ totalOrders: 0, totalRevenue: 0, activeRfqs: 0, pendingQuotations: 0, openRfqs: 0, savedSuppliers: 0, recentOrders: [], recentActivity: [] });
});

router.get("/analytics/platform", requireAuth, requireRole("admin"), async (req: AuthenticatedRequest, res): Promise<void> => {
  const users = await db.select().from(usersTable);
  const orders = await db.select().from(ordersTable);
  const rfqs = await db.select().from(rfqsTable);
  const companies = await db.select().from(companiesTable);

  const totalRevenue = orders.filter(o => o.status === "delivered").reduce((s, o) => s + parseFloat(o.total as string), 0);

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  const revenueByMonth = months.slice(0, now.getMonth() + 1).map((label, i) => ({
    label,
    value: orders.filter(o => {
      const d = new Date(o.createdAt);
      return d.getMonth() === i && d.getFullYear() === now.getFullYear();
    }).reduce((s, o) => s + parseFloat(o.total as string), 0),
  }));

  const userGrowth = months.slice(0, now.getMonth() + 1).map((label, i) => ({
    label,
    value: users.filter(u => {
      const d = new Date(u.createdAt);
      return d.getMonth() === i && d.getFullYear() === now.getFullYear();
    }).length,
  }));

  const topSuppliers = companies.filter(c => c.type === "supplier").sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 5).map(c => ({
    id: c.id, name: c.name, type: c.type, ownerId: c.ownerId, verified: c.verified,
    verifiedAt: c.verifiedAt ?? null, description: c.description ?? null, logo: c.logo ?? null,
    website: c.website ?? null, phone: c.phone ?? null, email: c.email ?? null,
    address: c.address ?? null, city: c.city ?? null, country: c.country ?? null,
    taxId: c.taxId ?? null, rating: c.rating ? parseFloat(c.rating) : null,
    reviewCount: c.reviewCount, productCount: c.productCount, categories: c.categories,
    certifications: c.certifications, gallery: c.gallery, createdAt: c.createdAt,
  }));

  res.json({
    totalUsers: users.length,
    totalRevenue,
    totalOrders: orders.length,
    totalRfqs: rfqs.length,
    activeSuppliers: users.filter(u => u.role === "supplier" && u.status === "active").length,
    activeBuyers: users.filter(u => u.role === "buyer" && u.status === "active").length,
    userGrowth,
    revenueByMonth,
    topCategories: [],
    topSuppliers,
  });
});

router.get("/analytics/supplier", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const userId = req.user!.id;
  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.ownerId, userId));
  const orders = company ? await db.select().from(ordersTable).where(eq(ordersTable.supplierId, company.id)) : [];
  const quotations = await db.select().from(quotationsTable).where(eq(quotationsTable.supplierId, userId));

  const totalRevenue = orders.filter(o => o.status === "delivered").reduce((s, o) => s + parseFloat(o.total as string), 0);
  const accepted = quotations.filter(q => q.status === "accepted").length;
  const conversionRate = quotations.length > 0 ? (accepted / quotations.length) * 100 : 0;

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  const revenueByMonth = months.slice(0, now.getMonth() + 1).map((label, i) => ({
    label,
    value: orders.filter(o => new Date(o.createdAt).getMonth() === i).reduce((s, o) => s + parseFloat(o.total as string), 0),
  }));

  res.json({
    totalRevenue,
    totalOrders: orders.length,
    totalQuotations: quotations.length,
    acceptedQuotations: accepted,
    conversionRate,
    revenueByMonth,
    topProducts: [],
    leadsByStage: [
      { stage: "New Leads", count: 0 },
      { stage: "Contacted", count: 0 },
      { stage: "Negotiation", count: 0 },
      { stage: "Won", count: accepted },
      { stage: "Lost", count: quotations.filter(q => q.status === "rejected").length },
    ],
  });
});

// Admin stats
router.get("/admin/stats", requireAuth, requireRole("admin"), async (req: AuthenticatedRequest, res): Promise<void> => {
  const users = await db.select().from(usersTable);
  const orders = await db.select().from(ordersTable);
  const rfqs = await db.select().from(rfqsTable);
  const subs = await db.select().from(subscriptionsTable);
  const companies = await db.select().from(companiesTable);

  const totalRevenue = orders.filter(o => o.status === "delivered").reduce((s, o) => s + parseFloat(o.total as string), 0);

  res.json({
    totalUsers: users.length,
    totalBuyers: users.filter(u => u.role === "buyer").length,
    totalSuppliers: users.filter(u => u.role === "supplier").length,
    totalMerchants: users.filter(u => u.role === "merchant").length,
    totalOrders: orders.length,
    totalRevenue,
    totalRfqs: rfqs.length,
    activeSubscriptions: subs.filter(s => s.status === "active").length,
    pendingVerifications: companies.filter(c => !c.verified).length,
    recentUsers: users.slice(-5).reverse().map(u => ({
      id: u.id, email: u.email, firstName: u.firstName, lastName: u.lastName,
      role: u.role, status: u.status, emailVerified: u.emailVerified,
      phone: u.phone ?? null, avatarUrl: u.avatarUrl ?? null,
      companyId: u.companyId ?? null, createdAt: u.createdAt, updatedAt: u.updatedAt ?? null,
    })),
    recentOrders: orders.slice(-5).reverse().map(o => ({
      id: o.id, orderNumber: o.orderNumber, buyerId: o.buyerId, buyerName: null,
      supplierId: o.supplierId, supplierName: null, quotationId: o.quotationId ?? null,
      items: [], subtotal: parseFloat(o.subtotal as string), tax: parseFloat(o.tax as string),
      total: parseFloat(o.total as string), currency: o.currency, status: o.status,
      deliveryAddress: o.deliveryAddress ?? null, notes: o.notes ?? null,
      createdAt: o.createdAt, updatedAt: o.updatedAt ?? null,
    })),
  });
});

router.get("/admin/audit-logs", requireAuth, requireRole("admin"), async (req: AuthenticatedRequest, res): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 50;

  const logs = await db.select().from(auditLogsTable);
  const users = await db.select().from(usersTable);
  const userMap = new Map(users.map(u => [u.id, u.email]));

  const total = logs.length;
  const data = logs.slice((page - 1) * limit, page * limit).map(l => ({
    id: l.id,
    userId: l.userId,
    userEmail: userMap.get(l.userId) ?? null,
    action: l.action,
    entityType: l.entityType,
    entityId: l.entityId ?? null,
    metadata: l.metadata ?? null,
    ipAddress: l.ipAddress ?? null,
    createdAt: l.createdAt,
  }));

  res.json({ data, total, page, limit });
});

export default router;
