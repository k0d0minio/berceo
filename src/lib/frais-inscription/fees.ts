import "server-only";

import { randomUUID } from "node:crypto";

import { and, desc, eq } from "drizzle-orm";
import type Stripe from "stripe";

import { db, professionalProfiles, registrationFees, users, type RegistrationFee, type User } from "@/db";
import { checkoutExpiry } from "@/lib/abonnements/rules";
import { isUniqueViolation } from "@/lib/demandes/requests";
import { isSessionId } from "@/lib/paiements/rules";
import { stripe } from "@/lib/paiements/stripe";

import { FEE_PATH, FEE_RETURN_PATH } from "./paths";
import { adminFeeState, FEE_PRICE_ENV, FEE_SESSION_KIND, feeOwed, isFeeSession, type AdminFeeState } from "./rules";

/*
 * The professional's registration fee (JAM-630): the only reads and writes of
 * `registration_fees`. A validated professional opens a Checkout in payment
 * mode (`startFee`); the payment is read from Stripe, never from the caller,
 * and copied onto the row (`confirmFeeCheckout`) by the webhook and by the
 * return page, whichever comes first. Every write is safe to repeat. It uses
 * the one Stripe client of the 3 % fee and changes nothing of it.
 */

function logError(what: string, context: Record<string, unknown>, error?: unknown): void {
  console.error(`[frais-inscription] ${what}`, {
    ...context,
    ...(error === undefined ? {} : { error: error instanceof Error ? error.name : typeof error }),
  });
}

function idOf(value: string | { id: string } | null | undefined): string | null {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

/** The fee's Stripe price id, from its environment variable; a missing one throws. */
function feePriceId(): string {
  const value = process.env[FEE_PRICE_ENV];
  if (!value) throw new Error(`${FEE_PRICE_ENV} is not set — the registration fee cannot be sold.`);
  return value;
}

async function rowsOf(userId: string): Promise<Pick<RegistrationFee, "status" | "paidAt">[]> {
  return db
    .select({ status: registrationFees.status, paidAt: registrationFees.paidAt })
    .from(registrationFees)
    .where(eq(registrationFees.userId, userId));
}

/** Whether she owes the fee now (`feeOwed`): validated, and nothing paid or exempt. */
export async function feeOwedNow(userId: string): Promise<boolean> {
  const [[profile], rows] = await Promise.all([
    db
      .select({ status: professionalProfiles.status })
      .from(professionalProfiles)
      .where(eq(professionalProfiles.userId, userId))
      .limit(1),
    rowsOf(userId),
  ]);
  return feeOwed(profile?.status ?? null, rows.map((row) => row.status));
}

/** The fee's state for the founders' pages. */
export async function adminFeeOf(userId: string): Promise<AdminFeeState> {
  return adminFeeState(await rowsOf(userId));
}

/** One registration fee paid, for the founders' list: when, by whom, how much (in cents). */
export type PaidRegistrationFee = {
  id: string
  paidAt: Date
  amountTotal: number | null
  userId: string
  firstName: string
  lastName: string
}

/** Every registration fee paid, the latest first, with the professional who paid it. */
export async function paidRegistrationFees(): Promise<PaidRegistrationFee[]> {
  const rows = await db
    .select({
      id: registrationFees.id,
      paidAt: registrationFees.paidAt,
      amountTotal: registrationFees.amountTotal,
      userId: users.id,
      firstName: users.firstName,
      lastName: users.lastName,
    })
    .from(registrationFees)
    .innerJoin(users, eq(users.id, registrationFees.userId))
    .where(eq(registrationFees.status, "payee"))
    .orderBy(desc(registrationFees.paidAt));
  return rows.flatMap((row) => (row.paidAt ? [{ ...row, paidAt: row.paidAt }] : []));
}

async function rowBySession(sessionId: string): Promise<RegistrationFee | null> {
  const [row] = await db
    .select()
    .from(registrationFees)
    .where(eq(registrationFees.stripeCheckoutSessionId, sessionId))
    .limit(1);
  return row ?? null;
}

/** Whose fee Checkout this is, for the return page: another professional's reads as not found. */
export async function feeOwner(sessionId: string): Promise<{ userId: string | null } | null> {
  if (!isSessionId(sessionId)) return null;
  const row = await rowBySession(sessionId);
  return row ? { userId: row.userId } : null;
}

export type FeeConfirmResult =
  | { kind: "payee" }
  | { kind: "enCours" }
  | { kind: "nonPayee" }
  | { kind: "inconnue" };

/**
 * A fee Checkout that came back (the webhook, the return page): the session
 * is read from Stripe. Paid, the row moves to `payee` once, with the amount
 * and the payment. Expired or failed, it ends. Safe to repeat.
 */
export async function confirmFeeCheckout(sessionId: string, now: Date): Promise<FeeConfirmResult> {
  if (!isSessionId(sessionId)) return { kind: "inconnue" };
  const row = await rowBySession(sessionId);
  if (!row) return { kind: "inconnue" };
  if (row.status === "payee") return { kind: "payee" };
  if (row.status === "terminee") return { kind: "nonPayee" };

  const session = await stripe().checkout.sessions.retrieve(sessionId);
  if (!isFeeSession(session)) return { kind: "inconnue" };
  if (session.status === "expired") {
    await markFeeClosed(sessionId, now);
    return { kind: "nonPayee" };
  }
  if (session.status !== "complete" || session.payment_status !== "paid") return { kind: "enCours" };

  try {
    await db
      .update(registrationFees)
      .set({
        status: "payee",
        paidAt: now,
        stripePaymentIntentId: idOf(session.payment_intent),
        amountTotal: session.amount_total,
        updatedAt: now,
      })
      .where(and(eq(registrationFees.id, row.id), eq(registrationFees.status, "en_attente")));
  } catch (error) {
    // A second paid Checkout of the same professional: the first one settles the fee.
    if (!isUniqueViolation(error)) throw error;
    logError("second paid fee checkout", { rowId: row.id, sessionId });
  }
  return { kind: "payee" };
}

/** A fee Checkout closed or failed unpaid: its row ends, only from `en_attente`. */
export async function markFeeClosed(sessionId: string, now: Date): Promise<void> {
  if (!isSessionId(sessionId)) return;
  await db
    .update(registrationFees)
    .set({ status: "terminee", endedAt: now, updatedAt: now })
    .where(and(eq(registrationFees.stripeCheckoutSessionId, sessionId), eq(registrationFees.status, "en_attente")));
}

export type FeeStartResult =
  | { kind: "stripe"; url: string }
  /** Nothing to pay: not validated yet, already paid, or exempt. */
  | { kind: "rienADu" }
  /** The payment of an earlier Checkout is still pending. */
  | { kind: "enCours" }
  | { kind: "erreur" };

/**
 * « Payer les frais d'inscription » (JAM-630): refused when she owes nothing.
 * An earlier open Checkout is closed first; one Stripe refuses to expire was
 * paid, and is confirmed instead. Then a Checkout in payment mode is opened
 * for the fee's one-off price, and recorded `en_attente`.
 */
export async function startFee(input: {
  user: Pick<User, "id" | "email">;
  siteUrl: string;
  now: Date;
}): Promise<FeeStartResult> {
  const { user, siteUrl, now } = input;
  if (!(await feeOwedNow(user.id))) return { kind: "rienADu" };

  const [open] = await db
    .select()
    .from(registrationFees)
    .where(and(eq(registrationFees.userId, user.id), eq(registrationFees.status, "en_attente")))
    .limit(1);
  if (open?.stripeCheckoutSessionId) {
    try {
      await stripe().checkout.sessions.expire(open.stripeCheckoutSessionId);
      await markFeeClosed(open.stripeCheckoutSessionId, now);
    } catch (error) {
      const result = await confirmFeeCheckout(open.stripeCheckoutSessionId, now);
      if (result.kind === "payee") return { kind: "rienADu" };
      if (result.kind === "enCours") return { kind: "enCours" };
      if (result.kind !== "nonPayee") {
        logError("fee checkout neither expired nor complete", { rowId: open.id }, error);
        return { kind: "erreur" };
      }
    }
  }

  let priceId: string;
  try {
    priceId = feePriceId();
  } catch (error) {
    logError("fee checkout not prepared", { userId: user.id }, error);
    return { kind: "erreur" };
  }

  const id = randomUUID();
  const metadata = { registration_fee_row_id: id, user_id: user.id, kind: FEE_SESSION_KIND };
  let session: Stripe.Checkout.Session;
  try {
    session = await stripe().checkout.sessions.create(
      {
        mode: "payment",
        locale: "fr",
        customer_email: user.email,
        payment_method_types: ["card", "bancontact"],
        line_items: [{ price: priceId, quantity: 1 }],
        invoice_creation: { enabled: true },
        client_reference_id: id,
        metadata,
        payment_intent_data: { metadata },
        expires_at: Math.floor(checkoutExpiry(now).getTime() / 1000),
        success_url: `${siteUrl}${FEE_RETURN_PATH}?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${siteUrl}${FEE_PATH}?frais=abandonne`,
      },
      { idempotencyKey: `inscription-pro-checkout-${id}` },
    );
  } catch (error) {
    logError("fee checkout not opened", { userId: user.id }, error);
    return { kind: "erreur" };
  }
  if (!session.url) {
    logError("fee checkout without a url", { userId: user.id, sessionId: session.id });
    return { kind: "erreur" };
  }

  try {
    await db.insert(registrationFees).values({
      id,
      userId: user.id,
      stripeCheckoutSessionId: session.id,
      createdAt: now,
      updatedAt: now,
    });
  } catch (error) {
    await stripe()
      .checkout.sessions.expire(session.id)
      .catch((expireError: unknown) => logError("racing fee checkout not expired", { sessionId: session.id }, expireError));
    if (isUniqueViolation(error)) return { kind: "enCours" };
    logError("fee not recorded", { userId: user.id, sessionId: session.id }, error);
    return { kind: "erreur" };
  }

  return { kind: "stripe", url: session.url };
}
