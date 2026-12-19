CREATE TABLE "gift_card_prices" (
	"plan" text PRIMARY KEY NOT NULL,
	"price_cents" integer NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "gift_card_prices_price" CHECK ("gift_card_prices"."price_cents" > 0),
	CONSTRAINT "gift_card_prices_plan" CHECK ("gift_card_prices"."plan" in ('une-nuit', 'decouverte', 'parenthese', 'serenite', 'premium'))
);
--> statement-breakpoint
CREATE TABLE "gift_cards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"stripe_checkout_session_id" text NOT NULL,
	"plan" text NOT NULL,
	"buyer_name" text NOT NULL,
	"buyer_email" text,
	"recipient_email" text NOT NULL,
	"message" text DEFAULT '' NOT NULL,
	"amount_paid" integer NOT NULL,
	"code" text NOT NULL,
	"stripe_promotion_code_id" text,
	"expires_at" timestamp with time zone NOT NULL,
	"email_sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "gift_cards_stripe_checkout_session_id_unique" UNIQUE("stripe_checkout_session_id"),
	CONSTRAINT "gift_cards_code_unique" UNIQUE("code"),
	CONSTRAINT "gift_cards_plan" CHECK ("gift_cards"."plan" in ('une-nuit', 'decouverte', 'parenthese', 'serenite', 'premium'))
);
