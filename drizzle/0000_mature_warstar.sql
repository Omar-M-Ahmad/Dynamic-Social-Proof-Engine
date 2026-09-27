CREATE TABLE "display_rules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"match_type" varchar(20) NOT NULL,
	"match_key" varchar(100),
	"match_value" varchar(255),
	"target_tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"priority" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"author_name" varchar(255) NOT NULL,
	"author_role_company" varchar(255),
	"content" text NOT NULL,
	"rating" smallint,
	"avatar_url" text,
	"ai_tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"ai_sentiment" varchar(20),
	"ai_tagging_status" varchar(20) DEFAULT 'pending' NOT NULL,
	"ai_tagged_at" timestamp with time zone,
	"source" varchar(50) DEFAULT 'manual' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tenants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(255) NOT NULL,
	"name" varchar(255) NOT NULL,
	"password_hash" text NOT NULL,
	"paddle_customer_id" varchar(255),
	"paddle_subscription_id" varchar(255),
	"plan" varchar(50) DEFAULT 'trial' NOT NULL,
	"subscription_status" varchar(50) DEFAULT 'trialing' NOT NULL,
	"current_period_end" timestamp with time zone,
	"api_key" varchar(64) NOT NULL,
	"allowed_domains" text[] DEFAULT '{}'::text[] NOT NULL,
	"monthly_impression_limit" integer DEFAULT 1000 NOT NULL,
	"monthly_impression_count" integer DEFAULT 0 NOT NULL,
	"usage_reset_at" timestamp with time zone DEFAULT date_trunc('month', now()) + interval '1 month' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tenants_email_unique" UNIQUE("email"),
	CONSTRAINT "tenants_api_key_unique" UNIQUE("api_key")
);
--> statement-breakpoint
CREATE TABLE "widget_analytics" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"tenant_id" uuid NOT NULL,
	"review_id" uuid,
	"event_type" varchar(20) NOT NULL,
	"page_url" text,
	"utm_source" varchar(100),
	"utm_campaign" varchar(100),
	"utm_industry" varchar(100),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "display_rules" ADD CONSTRAINT "display_rules_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "widget_analytics" ADD CONSTRAINT "widget_analytics_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "widget_analytics" ADD CONSTRAINT "widget_analytics_review_id_reviews_id_fk" FOREIGN KEY ("review_id") REFERENCES "public"."reviews"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_display_rules_tenant" ON "display_rules" USING btree ("tenant_id","priority");--> statement-breakpoint
CREATE INDEX "idx_reviews_tenant_active" ON "reviews" USING btree ("tenant_id","is_active");--> statement-breakpoint
CREATE INDEX "idx_reviews_tags_gin" ON "reviews" USING gin ("ai_tags");--> statement-breakpoint
CREATE INDEX "idx_reviews_pending_tagging" ON "reviews" USING btree ("ai_tagging_status") WHERE "reviews"."ai_tagging_status" = 'pending';--> statement-breakpoint
CREATE UNIQUE INDEX "idx_tenants_api_key" ON "tenants" USING btree ("api_key");--> statement-breakpoint
CREATE INDEX "idx_tenants_paddle_sub" ON "tenants" USING btree ("paddle_subscription_id");--> statement-breakpoint
CREATE INDEX "idx_analytics_tenant_date" ON "widget_analytics" USING btree ("tenant_id","created_at");