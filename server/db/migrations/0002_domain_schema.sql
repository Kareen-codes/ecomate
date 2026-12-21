CREATE TYPE "public"."appeal_status" AS ENUM('OPEN', 'UPHELD', 'DENIED');--> statement-breakpoint
CREATE TYPE "public"."challenge_type" AS ENUM('QUANTITY', 'ACTION', 'COMMUNITY');--> statement-breakpoint
CREATE TYPE "public"."currency" AS ENUM('ECOPOINTS', 'MONEY');--> statement-breakpoint
CREATE TYPE "public"."ledger_type" AS ENUM('EARN', 'SPEND', 'HOLD', 'RELEASE', 'TRANSFER');--> statement-breakpoint
CREATE TYPE "public"."listing_status" AS ENUM('PENDING_AI', 'IN_REVIEW', 'ACTIVE', 'REJECTED', 'EXPIRED', 'AWAITING_HANDOVER', 'COMPLETED', 'FAILED');--> statement-breakpoint
CREATE TYPE "public"."photo_kind" AS ENUM('WIDE', 'CLOSE_UP');--> statement-breakpoint
CREATE TYPE "public"."reason_code" AS ENUM('UNCLEAR_PHOTO', 'CODE_NOT_VISIBLE', 'WRONG_ACTION', 'DUPLICATE');--> statement-breakpoint
CREATE TYPE "public"."submission_status" AS ENUM('PENDING', 'APPROVED', 'REJECTED', 'UNREVIEWED');--> statement-breakpoint
CREATE TABLE "appeals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"listing_id" uuid NOT NULL,
	"message" text,
	"status" "appeal_status" DEFAULT 'OPEN' NOT NULL,
	"decided_by" uuid,
	"decided_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bids" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"listing_id" uuid NOT NULL,
	"bidder_id" uuid NOT NULL,
	"amount" integer NOT NULL,
	"hold_entry_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bids_amount_positive" CHECK ("bids"."amount" > 0)
);
--> statement-breakpoint
CREATE TABLE "handovers" (
	"listing_id" uuid NOT NULL,
	"buyer_id" uuid NOT NULL,
	"seller_id" uuid NOT NULL,
	"buyer_confirmed_at" timestamp with time zone,
	"seller_confirmed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "handovers_listing_id_pk" PRIMARY KEY("listing_id")
);
--> statement-breakpoint
CREATE TABLE "listings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"seller_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"materials" text NOT NULL,
	"photo_url" text NOT NULL,
	"imagekit_file_id" text NOT NULL,
	"currency" "currency" NOT NULL,
	"starting_price" integer NOT NULL,
	"current_bid" integer,
	"highest_bidder_id" uuid,
	"meetup_spot_id" uuid NOT NULL,
	"status" "listing_status" DEFAULT 'PENDING_AI' NOT NULL,
	"ai_result" jsonb,
	"duration_hours" integer NOT NULL,
	"starts_at" timestamp with time zone,
	"ends_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "listings_starting_price_positive" CHECK ("listings"."starting_price" > 0),
	CONSTRAINT "listings_current_bid_not_below_starting_price" CHECK ("listings"."current_bid" IS NULL OR "listings"."current_bid" >= "listings"."starting_price"),
	CONSTRAINT "listings_highest_bidder_matches_current_bid" CHECK (("listings"."current_bid" IS NULL AND "listings"."highest_bidder_id" IS NULL) OR ("listings"."current_bid" IS NOT NULL AND "listings"."highest_bidder_id" IS NOT NULL)),
	CONSTRAINT "listings_duration_allowed" CHECK ("listings"."duration_hours" IN (24, 48, 72)),
	CONSTRAINT "listings_start_end_pair" CHECK (("listings"."starts_at" IS NULL AND "listings"."ends_at" IS NULL) OR ("listings"."starts_at" IS NOT NULL AND "listings"."ends_at" IS NOT NULL AND "listings"."ends_at" > "listings"."starts_at"))
);
--> statement-breakpoint
CREATE TABLE "meetup_spots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "challenge_comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"challenge_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "challenge_comments_body_max_500" CHECK (char_length("challenge_comments"."body") <= 500)
);
--> statement-breakpoint
CREATE TABLE "challenge_members" (
	"challenge_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "challenge_members_pk" PRIMARY KEY("challenge_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "challenges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sponsor_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"type" "challenge_type" NOT NULL,
	"category_id" uuid,
	"target" integer NOT NULL,
	"reward_points" integer NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"meetup_note" text,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "challenges_target_positive" CHECK ("challenges"."target" > 0),
	CONSTRAINT "challenges_reward_points_nonnegative" CHECK ("challenges"."reward_points" >= 0),
	CONSTRAINT "challenges_start_before_end" CHECK ("challenges"."starts_at" < "challenges"."ends_at"),
	CONSTRAINT "challenges_meetup_note_max_200" CHECK ("challenges"."meetup_note" IS NULL OR char_length("challenges"."meetup_note") <= 200)
);
--> statement-breakpoint
CREATE TABLE "sponsors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"logo_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "weekly_templates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"instruction" text NOT NULL,
	"category_id" uuid NOT NULL,
	"points" integer NOT NULL,
	"target_count" integer DEFAULT 3 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "weekly_templates_points_nonnegative" CHECK ("weekly_templates"."points" >= 0),
	CONSTRAINT "weekly_templates_target_count_positive" CHECK ("weekly_templates"."target_count" > 0)
);
--> statement-breakpoint
CREATE TABLE "activity_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"base_points" integer NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "activity_categories_base_points_nonnegative" CHECK ("activity_categories"."base_points" >= 0)
);
--> statement-breakpoint
CREATE TABLE "guides" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category_id" uuid NOT NULL,
	"title" text NOT NULL,
	"steps" text[] NOT NULL,
	"common_mistakes" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "guides_steps_max_four" CHECK (COALESCE(array_length("guides"."steps", 1), 0) <= 4)
);
--> statement-breakpoint
CREATE TABLE "proof_codes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"code" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ledger_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"type" "ledger_type" NOT NULL,
	"delta_balance" integer NOT NULL,
	"delta_held" integer NOT NULL,
	"idempotency_key" text NOT NULL,
	"ref_type" text NOT NULL,
	"ref_id" uuid NOT NULL,
	"meta" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ledger_entries_deltas_match_type" CHECK ((
        ("ledger_entries"."type" = 'EARN' AND "ledger_entries"."delta_balance" >= 0 AND "ledger_entries"."delta_held" = 0)
        OR ("ledger_entries"."type" = 'SPEND' AND "ledger_entries"."delta_balance" < 0 AND "ledger_entries"."delta_held" = 0)
        OR ("ledger_entries"."type" = 'HOLD' AND "ledger_entries"."delta_balance" = 0 AND "ledger_entries"."delta_held" > 0)
        OR ("ledger_entries"."type" = 'RELEASE' AND "ledger_entries"."delta_balance" = 0 AND "ledger_entries"."delta_held" < 0)
        OR ("ledger_entries"."type" = 'TRANSFER' AND "ledger_entries"."delta_balance" <> 0 AND "ledger_entries"."delta_held" = 0)
      ))
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"body" text NOT NULL,
	"read_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "badges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "redemptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"reward_id" uuid NOT NULL,
	"cost" integer NOT NULL,
	"demo_code" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "redemptions_cost_nonnegative" CHECK ("redemptions"."cost" >= 0)
);
--> statement-breakpoint
CREATE TABLE "rewards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" "reward_type" NOT NULL,
	"title" text NOT NULL,
	"ecopoints_cost" integer NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rewards_ecopoints_cost_nonnegative" CHECK ("rewards"."ecopoints_cost" >= 0)
);
--> statement-breakpoint
CREATE TABLE "user_badges" (
	"user_id" uuid NOT NULL,
	"badge_id" uuid NOT NULL,
	"awarded_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_badges_pk" PRIMARY KEY("user_id","badge_id")
);
--> statement-breakpoint
CREATE TABLE "review_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"submission_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"reviewer_id" uuid NOT NULL,
	"decision" text NOT NULL,
	"reason_code" "reason_code",
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "review_log_kind_valid" CHECK ("review_log"."kind" IN ('REVIEW', 'AUDIT')),
	CONSTRAINT "review_log_decision_valid" CHECK ("review_log"."decision" IN ('APPROVED', 'REJECTED')),
	CONSTRAINT "review_log_reason_code_required" CHECK ("review_log"."decision" <> 'REJECTED' OR "review_log"."reason_code" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "submission_photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"submission_id" uuid NOT NULL,
	"kind" "photo_kind" NOT NULL,
	"imagekit_file_id" text NOT NULL,
	"url" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "submissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"category_id" uuid NOT NULL,
	"proof_code_id" uuid NOT NULL,
	"status" "submission_status" NOT NULL,
	"audit_selected" boolean DEFAULT false NOT NULL,
	"reason_code" "reason_code",
	"note" text,
	"challenge_id" uuid,
	"template_id" uuid,
	"week_index" integer,
	"credited_points" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "submissions_reason_code_required" CHECK ("submissions"."status" <> 'REJECTED' OR "submissions"."reason_code" IS NOT NULL),
	CONSTRAINT "submissions_template_week_pair" CHECK (("submissions"."template_id" IS NULL AND "submissions"."week_index" IS NULL) OR ("submissions"."template_id" IS NOT NULL AND "submissions"."week_index" IS NOT NULL)),
	CONSTRAINT "submissions_credited_points_nonnegative" CHECK ("submissions"."credited_points" >= 0)
);
--> statement-breakpoint
ALTER TABLE "appeals" ADD CONSTRAINT "appeals_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "appeals" ADD CONSTRAINT "appeals_decided_by_users_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bids" ADD CONSTRAINT "bids_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bids" ADD CONSTRAINT "bids_bidder_id_users_id_fk" FOREIGN KEY ("bidder_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bids" ADD CONSTRAINT "bids_hold_entry_id_ledger_entries_id_fk" FOREIGN KEY ("hold_entry_id") REFERENCES "public"."ledger_entries"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "handovers" ADD CONSTRAINT "handovers_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "handovers" ADD CONSTRAINT "handovers_buyer_id_users_id_fk" FOREIGN KEY ("buyer_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "handovers" ADD CONSTRAINT "handovers_seller_id_users_id_fk" FOREIGN KEY ("seller_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listings" ADD CONSTRAINT "listings_seller_id_users_id_fk" FOREIGN KEY ("seller_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listings" ADD CONSTRAINT "listings_highest_bidder_id_users_id_fk" FOREIGN KEY ("highest_bidder_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listings" ADD CONSTRAINT "listings_meetup_spot_id_meetup_spots_id_fk" FOREIGN KEY ("meetup_spot_id") REFERENCES "public"."meetup_spots"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenge_comments" ADD CONSTRAINT "challenge_comments_challenge_id_challenges_id_fk" FOREIGN KEY ("challenge_id") REFERENCES "public"."challenges"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenge_comments" ADD CONSTRAINT "challenge_comments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenge_members" ADD CONSTRAINT "challenge_members_challenge_id_challenges_id_fk" FOREIGN KEY ("challenge_id") REFERENCES "public"."challenges"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenge_members" ADD CONSTRAINT "challenge_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenges" ADD CONSTRAINT "challenges_sponsor_id_sponsors_id_fk" FOREIGN KEY ("sponsor_id") REFERENCES "public"."sponsors"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenges" ADD CONSTRAINT "challenges_category_id_activity_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."activity_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenges" ADD CONSTRAINT "challenges_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "weekly_templates" ADD CONSTRAINT "weekly_templates_category_id_activity_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."activity_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guides" ADD CONSTRAINT "guides_category_id_activity_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."activity_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proof_codes" ADD CONSTRAINT "proof_codes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger_entries" ADD CONSTRAINT "ledger_entries_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "redemptions" ADD CONSTRAINT "redemptions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "redemptions" ADD CONSTRAINT "redemptions_reward_id_rewards_id_fk" FOREIGN KEY ("reward_id") REFERENCES "public"."rewards"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_badges" ADD CONSTRAINT "user_badges_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_badges" ADD CONSTRAINT "user_badges_badge_id_badges_id_fk" FOREIGN KEY ("badge_id") REFERENCES "public"."badges"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_log" ADD CONSTRAINT "review_log_submission_id_submissions_id_fk" FOREIGN KEY ("submission_id") REFERENCES "public"."submissions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_log" ADD CONSTRAINT "review_log_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submission_photos" ADD CONSTRAINT "submission_photos_submission_id_submissions_id_fk" FOREIGN KEY ("submission_id") REFERENCES "public"."submissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_category_id_activity_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."activity_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_proof_code_id_proof_codes_id_fk" FOREIGN KEY ("proof_code_id") REFERENCES "public"."proof_codes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_challenge_id_challenges_id_fk" FOREIGN KEY ("challenge_id") REFERENCES "public"."challenges"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_template_id_weekly_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."weekly_templates"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "appeals_listing_id_unique" ON "appeals" USING btree ("listing_id");--> statement-breakpoint
CREATE INDEX "bids_listing_amount_desc_idx" ON "bids" USING btree ("listing_id","amount" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "listings_status_ends_at_idx" ON "listings" USING btree ("status","ends_at");--> statement-breakpoint
CREATE INDEX "listings_seller_created_at_idx" ON "listings" USING btree ("seller_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "meetup_spots_name_unique" ON "meetup_spots" USING btree ("name");--> statement-breakpoint
CREATE INDEX "challenge_comments_challenge_created_at_idx" ON "challenge_comments" USING btree ("challenge_id","created_at");--> statement-breakpoint
CREATE INDEX "challenge_members_user_id_idx" ON "challenge_members" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "challenges_status_starts_at_idx" ON "challenges" USING btree ("starts_at","ends_at");--> statement-breakpoint
CREATE UNIQUE INDEX "sponsors_name_unique" ON "sponsors" USING btree ("name");--> statement-breakpoint
CREATE UNIQUE INDEX "weekly_templates_title_unique" ON "weekly_templates" USING btree ("title");--> statement-breakpoint
CREATE UNIQUE INDEX "activity_categories_name_unique" ON "activity_categories" USING btree ("name");--> statement-breakpoint
CREATE UNIQUE INDEX "guides_category_title_unique" ON "guides" USING btree ("category_id","title");--> statement-breakpoint
CREATE INDEX "guides_category_id_idx" ON "guides" USING btree ("category_id");--> statement-breakpoint
CREATE UNIQUE INDEX "proof_codes_code_unique" ON "proof_codes" USING btree ("code");--> statement-breakpoint
CREATE INDEX "proof_codes_user_expires_at_idx" ON "proof_codes" USING btree ("user_id","expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "ledger_entries_idempotency_key_unique" ON "ledger_entries" USING btree ("idempotency_key");--> statement-breakpoint
CREATE INDEX "ledger_entries_user_created_at_idx" ON "ledger_entries" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "notifications_user_read_created_idx" ON "notifications" USING btree ("user_id","read_at","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "badges_code_unique" ON "badges" USING btree ("code");--> statement-breakpoint
CREATE UNIQUE INDEX "rewards_type_title_unique" ON "rewards" USING btree ("type","title");--> statement-breakpoint
CREATE UNIQUE INDEX "review_log_submission_review_unique" ON "review_log" USING btree ("submission_id") WHERE "review_log"."kind" = 'REVIEW';--> statement-breakpoint
CREATE INDEX "review_log_submission_created_at_idx" ON "review_log" USING btree ("submission_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "submission_photos_submission_kind_unique" ON "submission_photos" USING btree ("submission_id","kind");--> statement-breakpoint
CREATE UNIQUE INDEX "submissions_proof_code_id_unique" ON "submissions" USING btree ("proof_code_id");--> statement-breakpoint
CREATE INDEX "submissions_status_created_at_idx" ON "submissions" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "submissions_user_created_at_idx" ON "submissions" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "submissions_user_template_week_idx" ON "submissions" USING btree ("user_id","template_id","week_index");