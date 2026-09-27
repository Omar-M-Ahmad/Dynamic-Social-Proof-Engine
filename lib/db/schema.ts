// =============================================================================
// Drizzle ORM schema — single source of truth for the database structure.
// Run `npm run db:generate` to produce SQL migrations from this file, and
// `npm run db:migrate` to apply them (see drizzle.config.ts).
// =============================================================================

import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  smallint,
  boolean,
  jsonb,
  timestamp,
  bigserial,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// -----------------------------------------------------------------------------
// Tenants: each row is a paying customer account
// -----------------------------------------------------------------------------
export const tenants = pgTable(
  "tenants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    name: varchar("name", { length: 255 }).notNull(),
    passwordHash: text("password_hash").notNull(),

    // Billing (Paddle)
    paddleCustomerId: varchar("paddle_customer_id", { length: 255 }),
    paddleSubscriptionId: varchar("paddle_subscription_id", { length: 255 }),
    plan: varchar("plan", { length: 50 }).notNull().default("trial"),
    subscriptionStatus: varchar("subscription_status", { length: 50 })
      .notNull()
      .default("trialing"),
    currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),

    // Widget access control
    apiKey: varchar("api_key", { length: 64 }).notNull().unique(),
    allowedDomains: text("allowed_domains")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),

    // Usage limits
    monthlyImpressionLimit: integer("monthly_impression_limit").notNull().default(1000),
    monthlyImpressionCount: integer("monthly_impression_count").notNull().default(0),
    usageResetAt: timestamp("usage_reset_at", { withTimezone: true })
      .notNull()
      .default(sql`date_trunc('month', now()) + interval '1 month'`),

    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("idx_tenants_api_key").on(table.apiKey),
    index("idx_tenants_paddle_sub").on(table.paddleSubscriptionId),
  ]
);

// -----------------------------------------------------------------------------
// Reviews: the raw testimonial content per tenant
// -----------------------------------------------------------------------------
export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),

    authorName: varchar("author_name", { length: 255 }).notNull(),
    authorRoleCompany: varchar("author_role_company", { length: 255 }),
    content: text("content").notNull(),
    rating: smallint("rating"),
    avatarUrl: text("avatar_url"),

    // AI tagging pipeline state — decoupled from the widget render path on purpose
    aiTags: jsonb("ai_tags").notNull().default(sql`'[]'::jsonb`),
    aiSentiment: varchar("ai_sentiment", { length: 20 }),
    aiTaggingStatus: varchar("ai_tagging_status", { length: 20 }).notNull().default("pending"),
    aiTaggedAt: timestamp("ai_tagged_at", { withTimezone: true }),

    source: varchar("source", { length: 50 }).notNull().default("manual"),
    isActive: boolean("is_active").notNull().default(true),

    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_reviews_tenant_active").on(table.tenantId, table.isActive),
    index("idx_reviews_tags_gin").using("gin", table.aiTags),
    index("idx_reviews_pending_tagging")
      .on(table.aiTaggingStatus)
      .where(sql`${table.aiTaggingStatus} = 'pending'`),
  ]
);

// -----------------------------------------------------------------------------
// Widget analytics: impressions / clicks
// -----------------------------------------------------------------------------
export const widgetAnalytics = pgTable(
  "widget_analytics",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    reviewId: uuid("review_id").references(() => reviews.id, { onDelete: "set null" }),
    eventType: varchar("event_type", { length: 20 }).notNull(),
    pageUrl: text("page_url"),
    utmSource: varchar("utm_source", { length: 100 }),
    utmCampaign: varchar("utm_campaign", { length: 100 }),
    utmIndustry: varchar("utm_industry", { length: 100 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_analytics_tenant_date").on(table.tenantId, table.createdAt)]
);

// -----------------------------------------------------------------------------
// Dynamic display rules — how tenants map traffic context to review tags
// -----------------------------------------------------------------------------
export const displayRules = pgTable(
  "display_rules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    matchType: varchar("match_type", { length: 20 }).notNull(),
    matchKey: varchar("match_key", { length: 100 }),
    matchValue: varchar("match_value", { length: 255 }),
    targetTags: jsonb("target_tags").notNull().default(sql`'[]'::jsonb`),
    priority: integer("priority").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_display_rules_tenant").on(table.tenantId, table.priority)]
);
