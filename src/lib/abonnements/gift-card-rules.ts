import { isValidEmail } from "@/lib/auth/validation";
import { addDays, brusselsNow } from "@/lib/demandes/rules";

import { brusselsDayStart, isSignupChoice, SIGNUP_CHOICES, type SignupChoice } from "./rules";

/**
 * The gift card's rules that need neither the database nor Stripe (JAM-961):
 * the form's limits, the code, the validity, the state the founders read and
 * the price they set. Pure, so the tests hold them to the spec.
 */

/** The plans a card pays: the one-night plan and the four subscriptions, in the order of `/tarifs`. */
export const GIFT_CARD_CHOICES = SIGNUP_CHOICES;

/** How long a card is valid after its purchase, in months (the ticket's 12 months): the one place to change it. */
export const GIFT_CARD_VALIDITY_MONTHS = 12;

/** The form's limits. */
export const GIFT_CARD_NAME_MAX = 80;
export const GIFT_CARD_EMAIL_MAX = 254;
export const GIFT_CARD_MESSAGE_MAX = 300;

/** The least Stripe charges in euro: a card is never sold for less. */
export const GIFT_CARD_MIN_CENTS = 50;

export const GIFT_CARD_CODE_PREFIX = "CADEAU-";
/** No 0, O, 1, I or L: a code is read from an e-mail and typed. */
const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const CODE_LENGTH = 10;

/** A random code such as `CADEAU-K7M2QX9HTR`, from `random` (bytes), so a test can fix it. */
export function giftCardCode(random: Uint8Array): string {
  let body = "";
  for (let i = 0; i < CODE_LENGTH; i += 1) body += CODE_ALPHABET[(random[i] ?? 0) % CODE_ALPHABET.length];
  return `${GIFT_CARD_CODE_PREFIX}${body}`;
}

/**
 * The end of a card bought at `now`: the Brussels day `GIFT_CARD_VALIDITY_MONTHS`
 * later (the last day of a shorter month when that day does not exist) is its
 * last day, and the card ends when that day ends.
 */
export function giftCardExpiry(now: Date): Date {
  const [year, month, day] = brusselsNow(now).date.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month - 1 + GIFT_CARD_VALIDITY_MONTHS + 1, 0));
  const target = new Date(Date.UTC(year, month - 1 + GIFT_CARD_VALIDITY_MONTHS, Math.min(day, lastDay.getUTCDate())));
  return brusselsDayStart(addDays(target.toISOString().slice(0, 10), 1));
}

export type GiftCardState = "non_utilisee" | "utilisee" | "expiree";

/** What the list shows: used (read from Stripe), else expired by the end date, else unused. */
export function giftCardState(card: { redeemed: boolean; expiresAt: Date }, now: Date): GiftCardState {
  if (card.redeemed) return "utilisee";
  if (card.expiresAt.getTime() <= now.getTime()) return "expiree";
  return "non_utilisee";
}

export type GiftCardFormInput = { plan: string; buyerName: string; recipientEmail: string; message: string };
export type GiftCardFormError = "formule" | "nom" | "email" | "message";
export type GiftCardDraft = { plan: SignupChoice; buyerName: string; recipientEmail: string; message: string };

/** The purchase form, read again on the server: nothing else is accepted. Every error is returned, in the form's order. */
export function parseGiftCardForm(
  input: GiftCardFormInput,
): { ok: true; draft: GiftCardDraft } | { ok: false; errors: GiftCardFormError[] } {
  const errors: GiftCardFormError[] = [];
  if (!isSignupChoice(input.plan)) errors.push("formule");
  const buyerName = input.buyerName.trim();
  if (buyerName === "" || buyerName.length > GIFT_CARD_NAME_MAX) errors.push("nom");
  const recipientEmail = input.recipientEmail.trim();
  if (recipientEmail.length > GIFT_CARD_EMAIL_MAX || !isValidEmail(recipientEmail)) errors.push("email");
  const message = input.message.trim();
  if (message.length > GIFT_CARD_MESSAGE_MAX) errors.push("message");
  if (errors.length > 0 || !isSignupChoice(input.plan)) return { ok: false, errors };
  return { ok: true, draft: { plan: input.plan, buyerName, recipientEmail, message } };
}

/**
 * The price the team sets for a plan's card, typed in euros (« 19 » or « 19,90 »):
 * from the least Stripe charges to the plan's own price. Empty means the plan's
 * price again (null).
 */
export function parseGiftCardPrice(
  input: string,
  valueCents: number,
): { ok: true; priceCents: number | null } | { ok: false } {
  const text = input.trim().replace(",", ".");
  if (text === "") return { ok: true, priceCents: null };
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(text)) return { ok: false };
  const [euros, cents = ""] = text.split(".");
  const priceCents = Number(euros) * 100 + Number(cents.padEnd(2, "0"));
  if (priceCents < GIFT_CARD_MIN_CENTS || priceCents > valueCents) return { ok: false };
  return { ok: true, priceCents: priceCents === valueCents ? null : priceCents };
}
