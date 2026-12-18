import "server-only";

import { stripe } from "@/lib/paiements/stripe";

import { NIGHT_PASS_CHOICE, NIGHT_PASS_PRICE_ENV, PLANS, PRICE_ENV, type SignupChoice } from "./rules";

/**
 * The Stripe side of a gift card (JAM-961): the code is a coupon of 100 %,
 * `once`, limited to the Stripe product of the one plan the card pays, and
 * redeemable once, until the card's end. Its promotion code is the text the
 * family types on the Checkout of that plan. Stripe is read and written
 * here only; `./gift-cards.ts` keeps the rows.
 */

function priceEnvOf(choice: SignupChoice): string {
  return choice === NIGHT_PASS_CHOICE ? NIGHT_PASS_PRICE_ENV : PRICE_ENV[choice];
}

/** The plan's Stripe product, read from its price. Throws when the price is not set or cannot be read. */
async function productOf(choice: SignupChoice): Promise<string> {
  const name = priceEnvOf(choice);
  const priceId = process.env[name];
  if (!priceId) throw new Error(`${name} is not set — this gift card cannot be sold. See .env.example.`);
  const price = await stripe().prices.retrieve(priceId);
  return typeof price.product === "string" ? price.product : price.product.id;
}

/**
 * Throws unless the plan has a Stripe product of its own: a coupon limited to a
 * product that two plans share would pay both, so no card is sold then.
 */
export async function assertOwnProduct(choice: SignupChoice): Promise<void> {
  const own = await productOf(choice);
  const choices: SignupChoice[] = [NIGHT_PASS_CHOICE, ...PLANS];
  const others = await Promise.all(choices.filter((c) => c !== choice).map(productOf));
  if (others.includes(own)) throw new Error(`the plan ${choice} shares its Stripe product with another plan`);
}

/**
 * Makes the coupon and its promotion code for one card and returns the
 * promotion code's id. Stripe's idempotency keys, from the Checkout session,
 * make a retried call return the same objects.
 */
export async function createGiftCardPromotion(card: {
  plan: SignupChoice;
  code: string;
  expiresAt: Date;
  sessionId: string;
}): Promise<string> {
  const product = await productOf(card.plan);
  const expires = Math.floor(card.expiresAt.getTime() / 1000);
  const metadata = { source: "berceo", kind: "carte_cadeau", plan: card.plan };
  const coupon = await stripe().coupons.create(
    {
      name: card.code,
      percent_off: 100,
      duration: "once",
      applies_to: { products: [product] },
      max_redemptions: 1,
      redeem_by: expires,
      metadata,
    },
    { idempotencyKey: `carte-cadeau-coupon-${card.sessionId}` },
  );
  const promotionCode = await stripe().promotionCodes.create(
    {
      promotion: { type: "coupon", coupon: coupon.id },
      code: card.code,
      max_redemptions: 1,
      expires_at: expires,
      metadata,
    },
    { idempotencyKey: `carte-cadeau-code-${card.sessionId}` },
  );
  return promotionCode.id;
}

/** Whether the card's code was used, read from Stripe; null when Stripe cannot be read. */
export async function giftCardRedeemed(promotionCodeId: string): Promise<boolean | null> {
  try {
    return (await stripe().promotionCodes.retrieve(promotionCodeId)).times_redeemed >= 1;
  } catch (error) {
    console.error("[abonnements] gift card use not read", { error: error instanceof Error ? error.name : typeof error });
    return null;
  }
}
