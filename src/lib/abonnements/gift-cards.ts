import "server-only";

import { randomBytes } from "node:crypto";

import { and, desc, eq, isNull } from "drizzle-orm";
import type Stripe from "stripe";

import { db, giftCardPrices, giftCards } from "@/db";
import { abonnements } from "@/content/abonnements";
import { carteCadeau } from "@/content/carte-cadeau";
import { fill, words } from "@/content/locale";
import { formatDate } from "@/lib/demandes/format";
import { brusselsNow } from "@/lib/demandes/rules";
import { sendEmail } from "@/lib/email/send";
import { giftCardCopyEmail, giftCardEmail } from "@/lib/email/templates";
import { isSessionId } from "@/lib/paiements/rules";
import { stripe } from "@/lib/paiements/stripe";

import { priceCents, planWords } from "./format";
import { assertOwnProduct, createGiftCardPromotion, giftCardRedeemed } from "./gift-card-promo";
import {
  GIFT_CARD_CHOICES,
  giftCardCode,
  giftCardExpiry,
  giftCardState,
  type GiftCardDraft,
  type GiftCardState,
} from "./gift-card-rules";
import { NIGHT_PASS_CHOICE, isPlan, type SignupChoice } from "./rules";

/**
 * The gift cards (JAM-961). A visitor pays a plan's card price on Stripe's
 * Checkout (`mode: "payment"`, its metadata `kind: carte_cadeau`); the
 * webhook then makes the row, once per Checkout session, the one-use code at
 * Stripe (`./gift-card-promo.ts`) and the e-mail to the recipient, each step
 * safe to repeat. A failure throws, the webhook answers 500 and Stripe
 * retries. The price of each plan's card is its plan's price, or the lower
 * one the founders set (`gift_card_prices`).
 */

const t = words(carteCadeau);
const a = words(abonnements);

function logError(what: string, context: Record<string, unknown>, error?: unknown): void {
  console.error(`[abonnements] ${what}`, {
    ...context,
    ...(error === undefined ? {} : { error: error instanceof Error ? error.name : typeof error }),
  });
}

/** The words of a plan: its name, duration and the price a visitor reads. */
export function giftCardPlanWords(choice: SignupChoice): { name: string; duree: string; prix: string } {
  return choice === NIGHT_PASS_CHOICE ? a.uneNuit : planWords(choice);
}

export type GiftCardOffer = {
  plan: SignupChoice;
  name: string;
  duree: string;
  /** The plan's own price, in cents. */
  valueCents: number;
  /** What the card costs, in cents: the value, or the price the founders set. */
  priceCents: number;
};

/** The five cards on sale, with the price of each. A price that cannot be read counts as none set: the plan's own. */
export async function giftCardOffers(): Promise<GiftCardOffer[]> {
  let set = new Map<string, number>();
  try {
    set = new Map((await db.select().from(giftCardPrices)).map((row) => [row.plan, row.priceCents]));
  } catch (error) {
    logError("gift card prices not read", {}, error);
  }
  return GIFT_CARD_CHOICES.map((plan) => {
    const words = giftCardPlanWords(plan);
    const valueCents = priceCents(words.prix);
    return {
      plan,
      name: words.name,
      duree: words.duree,
      valueCents,
      priceCents: Math.min(set.get(plan) ?? valueCents, valueCents),
    };
  });
}

/** Sets a plan's card price, or puts the plan's own back with null. */
export async function setGiftCardPrice(plan: SignupChoice, price: number | null): Promise<void> {
  if (price === null) {
    await db.delete(giftCardPrices).where(eq(giftCardPrices.plan, plan));
    return;
  }
  await db
    .insert(giftCardPrices)
    .values({ plan, priceCents: price, updatedAt: new Date() })
    .onConflictDoUpdate({ target: giftCardPrices.plan, set: { priceCents: price, updatedAt: new Date() } });
}

export type StartGiftCardResult = { kind: "stripe"; url: string } | { kind: "erreur" };

/** Opens the Checkout of one card at its price. Nothing is kept here: the webhook makes the row once it is paid. */
export async function startGiftCard(draft: GiftCardDraft, siteUrl: string, now: Date): Promise<StartGiftCardResult> {
  try {
    const offer = (await giftCardOffers()).find((o) => o.plan === draft.plan);
    if (!offer) return { kind: "erreur" };
    await assertOwnProduct(draft.plan);
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      locale: "fr",
      payment_method_types: ["card", "bancontact"],
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: offer.priceCents,
            product_data: { name: fill(t.produit, { formule: offer.name }) },
          },
        },
      ],
      metadata: {
        kind: "carte_cadeau",
        plan: draft.plan,
        buyer_name: draft.buyerName,
        recipient_email: draft.recipientEmail,
        message: draft.message,
      },
      expires_at: Math.floor(now.getTime() / 1000) + 31 * 60,
      success_url: `${siteUrl}/carte-cadeau/merci?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/carte-cadeau`,
    });
    if (!session.url) {
      logError("gift card checkout without a url", { sessionId: session.id });
      return { kind: "erreur" };
    }
    return { kind: "stripe", url: session.url };
  } catch (error) {
    logError("gift card checkout not opened", {}, error);
    return { kind: "erreur" };
  }
}

/** Whether a Checkout is a gift card's, read from the metadata `startGiftCard` puts on it. */
export function isGiftCardSession(session: Pick<Stripe.Checkout.Session, "mode" | "metadata">): boolean {
  return session.mode === "payment" && session.metadata?.kind === "carte_cadeau";
}

function choiceOf(value: string | undefined): SignupChoice | null {
  return value === NIGHT_PASS_CHOICE || isPlan(value) ? value : null;
}

export type GiftCardPurchase = { email: string | null; formule: string | null; amountCents: number | null };

/**
 * What the thank-you page shows of a paid gift card, read from the Checkout at Stripe: the recipient's
 * address, the plan's name and the amount paid. Null for anything else, or on any failure.
 */
export async function giftCardPurchaseOf(sessionId: string | undefined): Promise<GiftCardPurchase | null> {
  if (!sessionId || !isSessionId(sessionId)) return null;
  try {
    const session = await stripe().checkout.sessions.retrieve(sessionId);
    if (!isGiftCardSession(session) || session.payment_status !== "paid") return null;
    const plan = choiceOf(session.metadata?.plan);
    return {
      email: session.metadata?.recipient_email || null,
      formule: plan ? giftCardPlanWords(plan).name : null,
      amountCents: session.amount_total ?? null,
    };
  } catch (error) {
    logError("gift card purchase not read", { sessionId }, error);
    return null;
  }
}

export type ConfirmGiftCardResult = "faite" | "enCours" | "inconnue";

/**
 * A gift card Checkout that was paid (the webhook): the session is read from
 * Stripe, never from the caller. The row is made once, unique on the session
 * id; the one-use code is made at Stripe once, then the e-mail leaves once.
 * Each step is skipped when it is done, so a replayed event changes nothing
 * and a failed step is finished by the retry. A failure throws.
 */
export async function confirmGiftCardCheckout(
  sessionId: string,
  siteUrl: string,
  now: Date,
): Promise<ConfirmGiftCardResult> {
  if (!isSessionId(sessionId)) return "inconnue";
  const session = await stripe().checkout.sessions.retrieve(sessionId);
  if (!isGiftCardSession(session)) return "inconnue";
  if (session.status !== "complete" || session.payment_status !== "paid") return "enCours";
  const plan = choiceOf(session.metadata?.plan);
  const meta = session.metadata ?? {};
  if (!plan || !meta.buyer_name || !meta.recipient_email) {
    logError("gift card checkout without its details", { sessionId });
    return "inconnue";
  }

  await db
    .insert(giftCards)
    .values({
      stripeCheckoutSessionId: sessionId,
      plan,
      buyerName: meta.buyer_name,
      buyerEmail: session.customer_details?.email ?? null,
      recipientEmail: meta.recipient_email,
      message: meta.message ?? "",
      amountPaid: session.amount_total ?? 0,
      code: giftCardCode(randomBytes(16)),
      expiresAt: giftCardExpiry(now),
    })
    .onConflictDoNothing({ target: giftCards.stripeCheckoutSessionId });
  const [card] = await db.select().from(giftCards).where(eq(giftCards.stripeCheckoutSessionId, sessionId)).limit(1);
  if (!card) throw new Error("the gift card row is missing");

  let promotionCodeId = card.stripePromotionCodeId;
  if (!promotionCodeId) {
    promotionCodeId = await createGiftCardPromotion({
      plan,
      code: card.code,
      expiresAt: card.expiresAt,
      sessionId,
    });
    await db.update(giftCards).set({ stripePromotionCodeId: promotionCodeId }).where(eq(giftCards.id, card.id));
  }

  // The e-mail: claimed just before the send, given back when the send fails; Resend's key keeps a retry single.
  const claimed = await db
    .update(giftCards)
    .set({ emailSentAt: now })
    .where(and(eq(giftCards.id, card.id), isNull(giftCards.emailSentAt)))
    .returning({ id: giftCards.id });
  if (claimed.length === 0) return "faite";
  try {
    const date = formatDate(brusselsNow(new Date(card.expiresAt.getTime() - 1)).date);
    await sendEmail(
      card.recipientEmail,
      giftCardEmail({
        siteUrl,
        acheteur: card.buyerName,
        formule: giftCardPlanWords(plan).name,
        message: card.message,
        code: card.code,
        date,
        url: `${siteUrl}/inscription-famille`,
      }),
      `carte-cadeau-${card.id}`,
    );
    if (card.buyerEmail) {
      await sendEmail(
        card.buyerEmail,
        giftCardCopyEmail({
          siteUrl,
          acheteur: card.buyerName,
          formule: giftCardPlanWords(plan).name,
          destinataire: card.recipientEmail,
          date,
        }),
        `carte-cadeau-copie-${card.id}`,
      );
    }
  } catch (error) {
    await db.update(giftCards).set({ emailSentAt: null }).where(eq(giftCards.id, card.id));
    throw error;
  }
  return "faite";
}

export type AdminGiftCard = {
  id: string;
  buyerName: string;
  buyerEmail: string | null;
  plan: SignupChoice;
  planName: string;
  /** In cents. */
  amountPaid: number;
  expiresAt: Date;
  state: GiftCardState;
};

/** Every card sold, newest first, each with its state. */
export async function readGiftCards(now: Date): Promise<AdminGiftCard[]> {
  const rows = await db.select().from(giftCards).orderBy(desc(giftCards.createdAt));
  return Promise.all(
    rows.map(async (row) => {
      const plan = choiceOf(row.plan) ?? NIGHT_PASS_CHOICE;
      const redeemed = row.stripePromotionCodeId ? await giftCardRedeemed(row.stripePromotionCodeId) : false;
      return {
        id: row.id,
        buyerName: row.buyerName,
        buyerEmail: row.buyerEmail,
        plan,
        planName: giftCardPlanWords(plan).name,
        amountPaid: row.amountPaid,
        expiresAt: row.expiresAt,
        state: giftCardState({ redeemed, expiresAt: row.expiresAt }, now),
      };
    }),
  );
}
