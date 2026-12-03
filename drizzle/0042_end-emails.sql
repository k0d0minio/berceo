ALTER TABLE "night_passes" ADD COLUMN "end_email_sent_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "end_email_sent_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "end_emails_opt_out_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "end_emails_token" uuid DEFAULT gen_random_uuid() NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_end_emails_token_unique" UNIQUE("end_emails_token");--> statement-breakpoint
-- JAM-631: a subscription that ended before this migration owes no end e-mail.
UPDATE "subscriptions" SET "end_email_sent_at" = "ended_at" WHERE "status" = 'terminee';
