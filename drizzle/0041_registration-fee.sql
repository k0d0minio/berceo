CREATE TYPE "public"."registration_fee_status" AS ENUM('en_attente', 'payee', 'terminee', 'dispensee');--> statement-breakpoint
CREATE TABLE "registration_fees" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"status" "registration_fee_status" DEFAULT 'en_attente' NOT NULL,
	"stripe_checkout_session_id" text,
	"stripe_payment_intent_id" text,
	"amount_total" integer,
	"paid_at" timestamp with time zone,
	"ended_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "registration_fees_stripe_checkout_session_id_unique" UNIQUE("stripe_checkout_session_id"),
	CONSTRAINT "registration_fees_paid" CHECK (("registration_fees"."status" = 'payee') = ("registration_fees"."paid_at" IS NOT NULL)),
	CONSTRAINT "registration_fees_ended" CHECK (("registration_fees"."status" = 'terminee') = ("registration_fees"."ended_at" IS NOT NULL)),
	CONSTRAINT "registration_fees_checkout" CHECK (("registration_fees"."status" = 'dispensee') = ("registration_fees"."stripe_checkout_session_id" IS NULL))
);
--> statement-breakpoint
ALTER TABLE "registration_fees" ADD CONSTRAINT "registration_fees_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "registration_fees_one_open_checkout" ON "registration_fees" USING btree ("user_id") WHERE "registration_fees"."status" = 'en_attente';--> statement-breakpoint
CREATE UNIQUE INDEX "registration_fees_one_settled" ON "registration_fees" USING btree ("user_id") WHERE "registration_fees"."status" IN ('payee', 'dispensee');--> statement-breakpoint
CREATE INDEX "registration_fees_user_id_idx" ON "registration_fees" USING btree ("user_id");--> statement-breakpoint
-- JAM-630, answer Q3 (Jamie, 2026-12-01): a professional who sent her file before the fee existed is exempt.
INSERT INTO "registration_fees" ("user_id", "status") SELECT "user_id", 'dispensee' FROM "professional_profiles" WHERE "status" <> 'brouillon';
