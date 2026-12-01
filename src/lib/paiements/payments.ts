import "server-only";

import { and, count, desc, eq, gte, inArray, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { after } from "next/server";
import type Stripe from "stripe";

import { admin } from "@/content/admin";
import { fill, words } from "@/content/locale";
import {
  careRequestApplications,
  db,
  payments,
  professionalProfiles,
  users,
  type Payment,
  type PaymentStatus,
  type RefundReason,
} from "@/db";
import { journalInsertAfter, type Person } from "@/lib/admin/journal";
import {
  confirmHoldStatement,
  creditPartHeld,
  feeHasLiveCredit,
  releaseHoldOfSessionStatement,
  releaseHoldStatement,
} from "@/lib/credits/credits";
import { UUID } from "@/lib/demandes/requests";
import { acceptAnswer } from "@/lib/reservations/bookings";
import { notifyBooking, notifySeriesBooking } from "@/lib/reservations/notify";

import { notifyRefund } from "./notify";
import {
  APP_REFUND,
  eurosFromCents,
  isRefundable,
  isSessionId,
  PAYMENTS_PAGE_SIZE,
  REFUNDABLE,
  refundFailed,
  refundKey,
  refundSync,
} from "./rules";
import { stripe } from "./stripe";

/**
 * The service fee (frais-de-service): the only reads and writes of `payments`
 * (bar the booking link `acceptAnswer` writes in its own transaction) and the
 * fee's calls to Stripe (the subscriptions make theirs in
 * `src/lib/abonnements/`). Since JAM-623 the family pays no fee and no
 * Checkout opens: « Accepter et réserver » books at once
 * (`src/lib/reservations/bookings.ts`). A Checkout opened before JAM-623 still
 * books through `confirmPayment`, called by the webhook and by the return
 * page, whichever comes first (D-102); a refund is always `refundFee` (D-94).
 * Each rule of ./rules.ts is held again in the SQL of the write it governs.
 *
 * A fee paid in part with a Berceo credit before JAM-623 gives its credit part
 * back on every way out of `en_attente` but the payment, and on every refund,
 * in the statement batch that writes the status (`src/lib/credits/`).
 */

function logError(what: string, context: Record<string, unknown>, error?: unknown): void {
  console.error(`[paiements] ${what}`, {
    ...context,
    ...(error === undefined
      ? {}
      : {
          error: error instanceof Error ? error.name : typeof error,
          // Drizzle wraps Postgres' error: its code (23505, 23514) is on the cause.
          code:
            (error as { code?: unknown } | null)?.code ??
            (error as { cause?: { code?: unknown } } | null)?.cause?.code,
        }),
  });
}


// ---------------------------------------------------------------------------
// Checkouts opened before JAM-623
// ---------------------------------------------------------------------------

type OpenCheckout = { id: string; stripeSessionId: string };

/**
 * Closes an open Checkout at Stripe and records it `expiree`. Stripe refuses to
 * expire one that is no longer open: read it then, and say whether it was paid
 * (the caller confirms it) or had expired on its own.
 */
async function closeCheckout(row: OpenCheckout): Promise<"expiree" | "payee"> {
  try {
    await stripe().checkout.sessions.expire(row.stripeSessionId);
  } catch (error) {
    const session = await stripe().checkout.sessions.retrieve(row.stripeSessionId);
    if (session.payment_status === "paid") return "payee";
    if (session.status !== "expired") {
      logError("checkout neither expired nor paid", { paymentId: row.id, status: session.status }, error);
      throw error;
    }
  }
  const now = new Date();
  // Every fee of the Checkout: one, or each night of a regular request (JAM-302).
  await db.batch([
    db
      .update(payments)
      .set({ status: "expiree", updatedAt: now })
      .where(and(eq(payments.stripeSessionId, row.stripeSessionId), eq(payments.status, "en_attente"))),
    db.execute(releaseHoldOfSessionStatement(row.stripeSessionId, now)),
  ]);
  return "expiree";
}

// ---------------------------------------------------------------------------
// The payment lands
// ---------------------------------------------------------------------------

export type ConfirmResult =
  | { kind: "reservee"; bookingId: string; requestId: string | null }
  | { kind: "enCours"; requestId: string | null }
  | { kind: "remboursee"; requestId: string | null }
  /** Paid, not bookable, and Stripe refused the refund: the founders see it on /admin/paiements. */
  | { kind: "remboursementEnAttente"; requestId: string | null }
  | { kind: "nonPayee"; requestId: string | null }
  | { kind: "inconnue" };

/** What a payment already past `en_attente` means for the family coming back. */
function outcome(row: Pick<Payment, "status" | "bookingId" | "requestId">): ConfirmResult {
  const requestId = row.requestId;
  switch (row.status) {
    case "payee":
      return row.bookingId ? { kind: "reservee", bookingId: row.bookingId, requestId } : { kind: "enCours", requestId };
    case "remboursee":
      return row.bookingId ? { kind: "reservee", bookingId: row.bookingId, requestId } : { kind: "remboursee", requestId };
    // A refund Stripe refused is not a refund: the founders see it on /admin/paiements.
    case "remboursement_echoue":
      return row.bookingId
        ? { kind: "reservee", bookingId: row.bookingId, requestId }
        : { kind: "remboursementEnAttente", requestId };
    default:
      return { kind: "nonPayee", requestId };
  }
}

/** The fees of one Checkout, in night order: one, or each night of a regular request (JAM-302). */
async function paymentsOfSession(sessionId: string): Promise<Payment[]> {
  return db
    .select()
    .from(payments)
    .where(eq(payments.stripeSessionId, sessionId))
    .orderBy(payments.nightDate);
}

async function paymentBySession(sessionId: string): Promise<Payment | null> {
  const [row] = await paymentsOfSession(sessionId);
  return row ?? null;
}

function paymentIntentId(value: string | { id: string } | null): string | null {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

/**
 * The booking a paid Checkout makes, once (D-102, D-103). The session is read
 * from Stripe, never from the caller; a conditional update takes the payment
 * `en_attente → payee`. A paid payment with no booking yet is settled by
 * whoever comes: the webhook, the return page, its « Actualiser » link, or
 * Stripe's retry after a failure of ours. Settling is safe to repeat: the
 * booking holds its rules in SQL (one booking per request, only against this
 * paid row), the e-mails leave from the caller that made the booking, and the
 * refund has one Stripe idempotency key.
 */
export async function confirmPayment(sessionId: string, siteUrl: string, now: Date): Promise<ConfirmResult> {
  if (!isSessionId(sessionId)) return { kind: "inconnue" };
  const rows = await paymentsOfSession(sessionId);
  if (rows.length > 1) return confirmSeries(sessionId, rows, siteUrl, now);
  const [row] = rows;
  if (!row) return { kind: "inconnue" };
  if (row.status === "payee" && !row.bookingId) return settle(row, siteUrl, now);
  if (row.status !== "en_attente" && row.status !== "expiree") return outcome(row);

  const session = await stripe().checkout.sessions.retrieve(sessionId);
  if (session.payment_status !== "paid") {
    if (session.status === "expired") await markSession(sessionId, "expiree");
    return { kind: "nonPayee", requestId: row.requestId };
  }
  // Stripe asked only what her credit did not pay (credits-au-paiement).
  if (session.amount_total !== row.amountCents - row.creditCents || session.currency !== row.currency) {
    logError("paid amount differs from the fee", { paymentId: row.id, amount: session.amount_total });
    throw new Error("paid amount differs from the fee");
  }

  const [[taken]] = await db.batch([
    db
      .update(payments)
      .set({
        status: "payee",
        paidAt: now,
        stripePaymentIntentId: paymentIntentId(session.payment_intent),
        updatedAt: now,
      })
      .where(and(eq(payments.id, row.id), inArray(payments.status, ["en_attente", "expiree"])))
      .returning(),
    db.execute(confirmHoldStatement(row.id, now)),
  ]);
  if (!taken) {
    const again = await paymentBySession(sessionId);
    if (again?.status === "payee" && !again.bookingId) return settle(again, siteUrl, now);
    return again ? outcome(again) : { kind: "inconnue" };
  }
  return settle(taken, siteUrl, now);
}

/**
 * `confirmPayment` for the Checkout of a regular request (JAM-302): the same
 * steps for every night's fee at once. Stripe's total must be the sum of what
 * the credit left to each fee; one update takes all of them to `payee`, and
 * each night's held credit is confirmed in the same batch. Then the nights are
 * settled together.
 */
async function confirmSeries(sessionId: string, rows: Payment[], siteUrl: string, now: Date): Promise<ConfirmResult> {
  const [first] = rows;
  const unsettled = rows.filter((row) => row.status === "payee" && !row.bookingId);
  if (!rows.some((row) => row.status === "en_attente" || row.status === "expiree")) {
    return unsettled.length > 0 ? settleSeries(unsettled, siteUrl, now) : outcome(first);
  }

  const session = await stripe().checkout.sessions.retrieve(sessionId);
  if (session.payment_status !== "paid") {
    if (session.status === "expired") await markSession(sessionId, "expiree");
    return { kind: "nonPayee", requestId: first.requestId };
  }
  const expected = rows.reduce((sum, row) => sum + row.amountCents - row.creditCents, 0);
  if (session.amount_total !== expected || session.currency !== first.currency) {
    logError("paid amount differs from the fees", { sessionId, amount: session.amount_total });
    throw new Error("paid amount differs from the fees");
  }

  await db.batch([
    db
      .update(payments)
      .set({
        status: "payee",
        paidAt: now,
        stripePaymentIntentId: paymentIntentId(session.payment_intent),
        updatedAt: now,
      })
      .where(and(eq(payments.stripeSessionId, sessionId), inArray(payments.status, ["en_attente", "expiree"]))),
    ...rows.map((row) => db.execute(confirmHoldStatement(row.id, now))),
  ]);
  const again = await paymentsOfSession(sessionId);
  const pending = again.filter((row) => row.status === "payee" && !row.bookingId);
  if (pending.length === 0) return again[0] ? outcome(again[0]) : { kind: "inconnue" };
  return settleSeries(pending, siteUrl, now);
}

/**
 * The paid fees of a regular request without a booking (JAM-302): each night
 * is booked as `settle` books one (D-102), or its own fee is refunded when its
 * booking can no longer be made (D-103). The nights booked here are told in
 * one pair of e-mails, with every declined professional told once.
 */
async function settleSeries(rows: Payment[], siteUrl: string, now: Date): Promise<ConfirmResult> {
  const sorted = [...rows].sort((a, b) => a.nightDate.localeCompare(b.nightDate));
  const made: { bookingId: string; requestId: string | null }[] = [];
  const declined: string[] = [];
  let refunded = false;
  let refundWaits = false;

  for (const payment of sorted) {
    const { requestId, applicationId, familyUserId } = payment;
    const held = await creditPartHeld(payment.id, payment.creditCents);
    const booked =
      held && requestId && applicationId && familyUserId
        ? await acceptAnswer(familyUserId, requestId, applicationId, payment.id, now)
        : ({ ok: false, reason: "introuvable" } as const);
    if (booked.ok) {
      made.push({ bookingId: booked.bookingId, requestId });
      declined.push(...booked.declined);
      continue;
    }

    const [current] = await db.select().from(payments).where(eq(payments.id, payment.id)).limit(1);
    // Booked by another caller meanwhile, or no longer paid: nothing to refund here.
    if (!current || current.bookingId || current.status !== "payee") continue;
    const refund = await refundFee(payment.id, "reservation_impossible", now);
    if (!refund.ok) {
      logError("paid fee neither booked nor refunded", { paymentId: payment.id, reason: refund.reason });
      refundWaits = true;
      continue;
    }
    if (refund.status !== "remboursee") {
      refundWaits = true;
      continue;
    }
    refunded = true;
    if (refund.recorded) after(() => notifyRefund(payment.id, siteUrl));
  }

  const [first] = made;
  if (first) {
    const bookingIds = made.map((booking) => booking.bookingId);
    after(() => notifySeriesBooking(bookingIds, declined, siteUrl));
    return { kind: "reservee", bookingId: first.bookingId, requestId: first.requestId };
  }
  const requestId = sorted[0]?.requestId ?? null;
  if (refundWaits) return { kind: "remboursementEnAttente", requestId };
  if (refunded) return { kind: "remboursee", requestId };
  const again = await db.select().from(payments).where(inArray(payments.id, sorted.map((row) => row.id)));
  const booked = again.find((row) => row.bookingId);
  if (booked) return outcome(booked);
  return again[0] ? outcome(again[0]) : { kind: "inconnue" };
}

/**
 * A paid fee without a booking: book it, or refund it when the booking can no
 * longer be made (D-103). A refusal is read again before refunding: another
 * caller may have just booked it, and a booked fee is never refunded here.
 */
async function settle(payment: Payment, siteUrl: string, now: Date): Promise<ConfirmResult> {
  const { requestId, applicationId, familyUserId } = payment;
  // A Checkout that closed, gave its credit back, then turned out paid holds too
  // little: it books nothing, and its card part is refunded (credits-au-paiement).
  const held = await creditPartHeld(payment.id, payment.creditCents);
  const booked =
    held && requestId && applicationId && familyUserId
      ? await acceptAnswer(familyUserId, requestId, applicationId, payment.id, now)
      : ({ ok: false, reason: "introuvable" } as const);

  if (booked.ok) {
    const { bookingId, declined } = booked;
    after(() => notifyBooking(bookingId, declined, siteUrl));
    return { kind: "reservee", bookingId, requestId };
  }

  const [current] = await db.select().from(payments).where(eq(payments.id, payment.id)).limit(1);
  if (!current) return { kind: "inconnue" };
  if (current.bookingId || current.status !== "payee") return outcome(current);

  const refund = await refundFee(payment.id, "reservation_impossible", now);
  if (!refund.ok) {
    // A paid fee neither booked nor refunded: never silent, the founders must see it.
    logError("paid fee neither booked nor refunded", { paymentId: payment.id, reason: refund.reason });
    const [again] = await db.select().from(payments).where(eq(payments.id, payment.id)).limit(1);
    return again ? outcome(again) : { kind: "inconnue" };
  }
  if (refund.status !== "remboursee") return { kind: "remboursementEnAttente", requestId };
  if (refund.recorded) after(() => notifyRefund(payment.id, siteUrl));
  return { kind: "remboursee", requestId };
}

/** The webhook's word on a Checkout that closed unpaid: `expiree` or `echouee`, only from `en_attente`. */
export async function markSession(sessionId: string, status: "expiree" | "echouee"): Promise<void> {
  if (!isSessionId(sessionId)) return;
  const now = new Date();
  await db.batch([
    db
      .update(payments)
      .set({ status, updatedAt: now })
      .where(and(eq(payments.stripeSessionId, sessionId), eq(payments.status, "en_attente"))),
    // Her credit held by this Checkout goes back to her (credits-au-paiement).
    db.execute(releaseHoldOfSessionStatement(sessionId, now)),
  ]);
}

export type AbandonResult =
  | { kind: "abandonnee"; requestId: string | null }
  | { kind: "dejaPaye"; sessionId: string }
  | { kind: "inconnue" };

/**
 * « Retour » on Stripe's page (D-92): her own open Checkout is closed at once.
 * One that turned out paid in the meantime is confirmed instead.
 */
export async function abandonCheckout(paymentId: string, userId: string): Promise<AbandonResult> {
  if (!UUID.test(paymentId)) return { kind: "inconnue" };
  const [row] = await db
    .select({ id: payments.id, status: payments.status, stripeSessionId: payments.stripeSessionId, requestId: payments.requestId })
    .from(payments)
    .where(and(eq(payments.id, paymentId), eq(payments.familyUserId, userId)))
    .limit(1);
  if (!row) return { kind: "inconnue" };
  const { stripeSessionId } = row;
  if (row.status === "en_attente" && stripeSessionId && (await closeCheckout({ id: row.id, stripeSessionId })) === "payee") {
    return { kind: "dejaPaye", sessionId: stripeSessionId };
  }
  return { kind: "abandonnee", requestId: row.requestId };
}

// ---------------------------------------------------------------------------
// Refunds
// ---------------------------------------------------------------------------

export type RefundResult =
  | {
      ok: true;
      status: Extract<PaymentStatus, "remboursee" | "remboursement_echoue">;
      /** False when another caller had already recorded this same refund. */
      recorded: boolean;
    }
  | { ok: false; reason: "introuvable" | "statut" | "credit" };

/** Who asked for a refund from the back office, for the journal (D-101). */
export type RefundBy = { admin: Person; motif: string };

/**
 * The one refund (D-94): the whole fee, a `payee` payment only (or one whose
 * refund failed, to try again), one Stripe idempotency key per payment and
 * attempt, so however many callers ask, Stripe refunds once. It records the
 * refund's id, moment and reason; a refund asked from the back office writes
 * its `frais_rembourses` journal line in the same statement as the record, so
 * one is never without the other. A caller that finds this same refund already
 * recorded by another answers ok, and records nothing twice. It never touches
 * the booking. A fee that became a live credit is refused before Stripe
 * (annulations-table): one fee is never both credited and refunded. No end of a
 * garde calls it any more; `annulation_professionnelle` stays for the fees
 * refunded before the founders' table.
 *
 * A fee a credit paid in part refunds its card part at Stripe, and its credit
 * part goes back to the credit it came from (credits-au-paiement, Jamie
 * 2026-10-29). A fee the credit paid whole calls no Stripe: the record gives
 * the credit back alone. A credit is never refunded to a card.
 */
export async function refundFee(
  paymentId: string,
  reason: RefundReason,
  now: Date,
  by?: RefundBy,
): Promise<RefundResult> {
  const [row] = await db
    .select({
      payment: payments,
      family: { id: users.id, firstName: users.firstName, lastName: users.lastName },
      credited: feeHasLiveCredit(payments.id),
    })
    .from(payments)
    .leftJoin(users, eq(users.id, payments.familyUserId))
    .where(eq(payments.id, paymentId))
    .limit(1);
  if (!row) return { ok: false, reason: "introuvable" };
  const { payment } = row;
  const cardCents = payment.amountCents - payment.creditCents;
  if (!isRefundable(payment.status)) return { ok: false, reason: "statut" };
  if (cardCents > 0 && !payment.stripePaymentIntentId) return { ok: false, reason: "statut" };
  if (row.credited) return { ok: false, reason: "credit" };

  let refund: { id: string | null; status: string | null } = { id: null, status: null };
  if (cardCents > 0 && payment.stripePaymentIntentId) {
    const previous = payment.status === "remboursement_echoue" ? payment.stripeRefundId : null;
    // The PaymentIntent holds the card part only: Stripe refunds that, never the credit.
    // One fee's card part only: the nights of a regular request share one PaymentIntent (JAM-302).
    const made = await stripe().refunds.create(
      {
        payment_intent: payment.stripePaymentIntentId,
        amount: cardCents,
        metadata: { ...APP_REFUND, payment_id: payment.id },
      },
      { idempotencyKey: refundKey(payment.id, previous) },
    );
    refund = { id: made.id, status: made.status };
  }
  const status = refundFailed(refund.status) ? "remboursement_echoue" : "remboursee";
  if (status === "remboursement_echoue") logError("refund failed at Stripe", { paymentId: payment.id });

  let recorded: boolean;
  if (by) {
    const family = row.family;
    const detail = fill(words(admin).paiements.detailJournal, {
      montant: eurosFromCents(payment.amountCents),
      motif: by.motif,
    });
    const at = now.toISOString();
    const written = await journalInsertAfter(
      sql`done as (
        update payments
        set status = ${status}::payment_status, stripe_refund_id = ${refund.id}, refunded_at = ${at}::timestamptz,
            refund_reason = ${reason}::refund_reason, updated_at = ${at}::timestamptz
        where id = ${payment.id} and status in ('payee', 'remboursement_echoue') -- REFUNDABLE, ./rules.ts
        returning id
      )`,
      "done",
      {
        action: "frais_rembourses",
        subject: family ? { id: family.id, name: `${family.firstName} ${family.lastName}`.trim() } : null,
        admin: by.admin,
        detail,
        at: now,
      },
    );
    recorded = written.rows.length > 0;
    // The journal's statement is one; the credit part follows it, guarded on the status it wrote.
    if (payment.creditCents > 0) await db.execute(releaseHoldStatement(payment.id, now));
  } else {
    const [updated] = await db.batch([
      db
        .update(payments)
        .set({ status, stripeRefundId: refund.id, refundedAt: now, refundReason: reason, updatedAt: now })
        .where(and(eq(payments.id, payment.id), inArray(payments.status, [...REFUNDABLE])))
        .returning({ id: payments.id }),
      db.execute(releaseHoldStatement(payment.id, now)),
    ]);
    recorded = updated.length > 0;
  }

  if (!recorded) {
    // Another caller got there first: fine if it recorded this very refund.
    const [again] = await db
      .select({ stripeRefundId: payments.stripeRefundId })
      .from(payments)
      .where(eq(payments.id, payment.id))
      .limit(1);
    if (again?.stripeRefundId !== refund.id) return { ok: false, reason: "statut" };
  }
  return { ok: true, status, recorded };
}

/**
 * A refund Stripe reports (webhook, D-101): one made in the dashboard is
 * recorded `remboursee`, reason `stripe`; a failure of the refund the row
 * carries marks it `remboursement_echoue`. The app's own refunds are left to
 * `refundFee`.
 */
export async function syncRefund(refund: Stripe.Refund): Promise<void> {
  const intent = paymentIntentId(refund.payment_intent);
  if (!intent) return;
  // The app's refund names its fee; the nights of a regular request share one PaymentIntent (JAM-302).
  const named = refund.metadata?.payment_id;
  const rows = await db
    .select()
    .from(payments)
    .where(
      and(
        eq(payments.stripePaymentIntentId, intent),
        named && UUID.test(named) ? eq(payments.id, named) : undefined,
      ),
    );
  if (rows.length > 1) {
    // A dashboard refund on a shared PaymentIntent names no night: the founders settle it by hand.
    logError("refund on a shared payment intent", { refundId: refund.id, fees: rows.length });
    return;
  }
  const [payment] = rows;
  if (!payment) return;

  const sync = refundSync(payment, {
    id: refund.id,
    status: refund.status,
    fromApp: refund.metadata?.source === APP_REFUND.source,
  });
  if (sync.kind === "dashboard") {
    const at = new Date(refund.created * 1000);
    const now = new Date();
    await db.batch([
      db
        .update(payments)
        .set({ status: "remboursee", stripeRefundId: refund.id, refundedAt: at, refundReason: "stripe", updatedAt: now })
        .where(and(eq(payments.id, payment.id), eq(payments.status, "payee"))),
      // A refund made in Stripe's dashboard gives the credit part back too (credits-au-paiement).
      db.execute(releaseHoldStatement(payment.id, now)),
    ]);
  } else if (sync.kind === "echec") {
    await db
      .update(payments)
      .set({ status: "remboursement_echoue", updatedAt: new Date() })
      .where(
        and(eq(payments.id, payment.id), eq(payments.status, "remboursee"), eq(payments.stripeRefundId, refund.id)),
      );
    logError("refund failed at Stripe", { paymentId: payment.id });
  }
}

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

/** Whose payment a session is, and for which request: to check who is coming back from Stripe. */
export async function paymentOwner(
  sessionId: string,
): Promise<{ familyUserId: string | null; requestId: string | null } | null> {
  if (!isSessionId(sessionId)) return null;
  const row = await paymentBySession(sessionId);
  return row ? { familyUserId: row.familyUserId, requestId: row.requestId } : null;
}

export type BookingFee = {
  id: string;
  status: PaymentStatus;
  amountCents: number;
  /** The part a Berceo credit paid (credits-au-paiement). */
  creditCents: number;
};

/**
 * The fee that made each of these bookings, by booking id: a cancelled garde's
 * page says what became of it, the founders' list of reports shows it. A
 * booking made before the fee existed has none.
 */
export async function bookingFees(bookingIds: string[]): Promise<Map<string, BookingFee>> {
  const ids = bookingIds.filter((id) => UUID.test(id));
  if (ids.length === 0) return new Map();
  const rows = await db
    .select({
      bookingId: payments.bookingId,
      id: payments.id,
      status: payments.status,
      amountCents: payments.amountCents,
      creditCents: payments.creditCents,
    })
    .from(payments)
    .where(inArray(payments.bookingId, ids));
  return new Map(
    rows.flatMap(({ bookingId, ...fee }) => (bookingId ? [[bookingId, fee] as const] : [])),
  );
}

export type AdminPayment = Pick<
  Payment,
  | "id"
  | "createdAt"
  | "nightDate"
  | "nightRateEur"
  | "amountCents"
  | "creditCents"
  | "status"
  | "expiresAt"
  | "stripePaymentIntentId"
  | "refundedAt"
  | "refundReason"
> & {
  family: string | null;
  professional: string | null;
  /** Owed back to the family after the professional cancelled (D-162). */
  toRefund: boolean;
  /** Turned into a live credit by the founders' table (annulations-table): never refunded on top. */
  credited: boolean;
};

const professionalUser = alias(users, "professional_user");

/**
 * The fees paid at or after `since` (back-office-admin, D-133): the overview's
 * « Paiements récents » counts with this condition and its link lists with it,
 * so the number and the list cannot disagree. No `since`, every payment.
 */
function paidSince(since: Date | null) {
  return since ? gte(payments.paidAt, since) : undefined;
}

/**
 * A fee Berceo still owes (D-162): refundable, its booking cancelled by the
 * professional, kind `annulation` (D-2), and no live credit made of it. Since
 * the founders' table (annulations-table) such a cancellation turns the fee
 * into a credit, so only a cancellation made before it still waits here. An
 * absence is the founders' call (D-106), never flagged. The row mark, the
 * « À rembourser » filter and the overview's count all read this one
 * condition (D-133, D-164).
 */
function awaitingRefund() {
  return sql<boolean>`(${inArray(payments.status, [...REFUNDABLE])} and exists (
    select 1 from bookings as rb
    where rb.id = ${payments.bookingId}
      and rb.status = 'annulee'
      and rb.cancelled_by = 'professionnelle'
      and rb.cancellation_kind = 'annulation'
  ) and not ${feeHasLiveCredit(payments.id)})`;
}

/** How many fees Berceo still owes: the overview's « frais à rembourser » line. */
export async function awaitingRefundCount(): Promise<number> {
  const [row] = await db.select({ n: count() }).from(payments).where(awaitingRefund());
  return row?.n ?? 0;
}

/** How many fees were paid at or after `since`: the overview's « Paiements récents ». */
export async function paymentCountSince(since: Date): Promise<number> {
  const [row] = await db.select({ n: count() }).from(payments).where(paidSince(since));
  return row?.n ?? 0;
}

/**
 * One page of the fees, newest first, for the founders (D-93): every fee, the
 * ones paid since a moment (D-133), or only the ones to refund (D-164).
 */
export type PaymentsView = { kind: "tous" } | { kind: "depuis"; since: Date } | { kind: "aRembourser" };

function viewWhere(view: PaymentsView) {
  if (view.kind === "depuis") return paidSince(view.since);
  if (view.kind === "aRembourser") return awaitingRefund();
  return undefined;
}

export async function readPayments(
  page: number,
  view: PaymentsView = { kind: "tous" },
): Promise<{ rows: AdminPayment[]; pages: number }> {
  const where = viewWhere(view);
  const [rows, [total]] = await Promise.all([
    db
      .select({
        id: payments.id,
        createdAt: payments.createdAt,
        nightDate: payments.nightDate,
        nightRateEur: payments.nightRateEur,
        amountCents: payments.amountCents,
        creditCents: payments.creditCents,
        status: payments.status,
        expiresAt: payments.expiresAt,
        stripePaymentIntentId: payments.stripePaymentIntentId,
        refundedAt: payments.refundedAt,
        refundReason: payments.refundReason,
        familyFirstName: users.firstName,
        familyLastName: users.lastName,
        professional: professionalUser.firstName,
        toRefund: awaitingRefund(),
        credited: feeHasLiveCredit(payments.id),
      })
      .from(payments)
      .leftJoin(users, eq(users.id, payments.familyUserId))
      .leftJoin(careRequestApplications, eq(careRequestApplications.id, payments.applicationId))
      .leftJoin(professionalProfiles, eq(professionalProfiles.id, careRequestApplications.profileId))
      .leftJoin(professionalUser, eq(professionalUser.id, professionalProfiles.userId))
      .where(where)
      .orderBy(desc(payments.createdAt), desc(payments.id))
      .limit(PAYMENTS_PAGE_SIZE)
      .offset((page - 1) * PAYMENTS_PAGE_SIZE),
    db.select({ n: count() }).from(payments).where(where),
  ]);
  return {
    rows: rows.map(({ familyFirstName, familyLastName, ...rest }) => ({
      ...rest,
      family: familyFirstName === null ? null : `${familyFirstName} ${familyLastName ?? ""}`.trim(),
    })),
    pages: Math.max(1, Math.ceil(total.n / PAYMENTS_PAGE_SIZE)),
  };
}
