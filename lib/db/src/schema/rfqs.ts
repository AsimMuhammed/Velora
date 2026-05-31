import { pgTable, text, serial, integer, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const rfqStatusEnum = pgEnum("rfq_status", ["open", "closed", "awarded", "cancelled"]);
export const quotationStatusEnum = pgEnum("quotation_status", ["pending", "accepted", "rejected", "withdrawn"]);

export const rfqsTable = pgTable("rfqs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  buyerId: integer("buyer_id").notNull(),
  categoryId: integer("category_id"),
  quantity: integer("quantity"),
  unit: text("unit"),
  budget: numeric("budget", { precision: 12, scale: 2 }),
  currency: text("currency").notNull().default("USD"),
  deadline: timestamp("deadline", { withTimezone: true }),
  deliveryLocation: text("delivery_location"),
  status: rfqStatusEnum("status").notNull().default("open"),
  quotationCount: integer("quotation_count").notNull().default(0),
  attachments: text("attachments").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const quotationsTable = pgTable("quotations", {
  id: serial("id").primaryKey(),
  rfqId: integer("rfq_id").notNull(),
  supplierId: integer("supplier_id").notNull(),
  price: numeric("price", { precision: 12, scale: 2 }),
  currency: text("currency").notNull().default("USD"),
  quantity: integer("quantity"),
  unit: text("unit"),
  deliveryDays: integer("delivery_days"),
  validUntil: timestamp("valid_until", { withTimezone: true }),
  notes: text("notes"),
  status: quotationStatusEnum("status").notNull().default("pending"),
  attachments: text("attachments").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertRfqSchema = createInsertSchema(rfqsTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertQuotationSchema = createInsertSchema(quotationsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertRfq = z.infer<typeof insertRfqSchema>;
export type Rfq = typeof rfqsTable.$inferSelect;
export type Quotation = typeof quotationsTable.$inferSelect;
