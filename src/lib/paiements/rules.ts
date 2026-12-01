import type { PaymentStatus, RefundReason } from "@/db/schema";

/**
 * The service fee's rules that need neither the database nor Stripe. The
 * family pays no fee since JAM-623; these rules read the fees paid before it:
 * how a stale Checkout reads (D-92), which payments a refund accepts and the key that makes it happen
 * once (D-94), and the page of the admin list. Pure, so the tests hold them
 * to the spec; `./payments.ts` holds them again in its SQL.
 */

/** A Stripe Checkout session id, test or live: the only form the return pages accept. */
export function isSessionId(value: string | null | undefined): value is string {
  return typeof value === "string" && /^cs_(test|live)_[A-Za-z0-9]+$/.test(value);
}

/** « 4,11 »: cents as French euros, a comma and always two decimals (the € is the catalogue's). */
export function eurosFromCents(cents: number): string {
  const euros = Math.trunc(cents / 100);
  const rest = String(Math.abs(cents % 100)).padStart(2, "0");
  return `${euros},${rest}`;
}

/**
 * How a payment reads today: an open Checkout past its expiry is expired,
 * whether or not Stripe's webhook came to say so (previews never get it, D-92).
 */
export function effectiveStatus(
  payment: { status: PaymentStatus; expiresAt: Date },
  now: Date,
): PaymentStatus {
  if (payment.status === "en_attente" && payment.expiresAt.getTime() <= now.getTime()) return "expiree";
  return payment.status;
}

/**
 * The statuses a refund accepts: a paid fee, or one whose refund Stripe
 * reported failed, to try again (D-94). Anything else is refused.
 */
export const REFUNDABLE = ["payee", "remboursement_echoue"] as const satisfies readonly PaymentStatus[];

export function isRefundable(status: PaymentStatus): boolean {
  return (REFUNDABLE as readonly PaymentStatus[]).includes(status);
}

/**
 * Stripe's idempotency key for a refund: one per payment and attempt. Two calls
 * on the same state send the same key, so Stripe makes one refund; a retry
 * after a failed refund names the failed one, so it is a new attempt.
 */
export function refundKey(paymentId: string, failedRefundId: string | null): string {
  return failedRefundId ? `frais-remboursement-${paymentId}-${failedRefundId}` : `frais-remboursement-${paymentId}`;
}

/** A Stripe refund's status as the record reads it: failed or not. */
export function refundFailed(stripeStatus: string | null | undefined): boolean {
  return stripeStatus === "failed" || stripeStatus === "canceled";
}

/** The metadata the app puts on its own refunds, so the webhook leaves them to it. */
export const APP_REFUND = { source: "berceo" } as const;

/**
 * What a refund Stripe reports does to a payment (webhook, D-101): a live
 * refund on a paid fee, not made by the app, was made in the dashboard
 * (`stripe`); a failed one on the refund the row carries marks it
 * `remboursement_echoue`; anything else changes nothing. The app's own
 * refunds are recorded by `refundFee`, which knows their reason.
 */
export type RefundSync =
  | { kind: "dashboard" }
  | { kind: "echec" }
  | { kind: "rien" };

export function refundSync(
  payment: { status: PaymentStatus; stripeRefundId: string | null },
  refund: { id: string; status: string | null | undefined; fromApp: boolean },
): RefundSync {
  if (refundFailed(refund.status)) {
    return payment.stripeRefundId === refund.id && payment.status === "remboursee" ? { kind: "echec" } : { kind: "rien" };
  }
  return payment.status === "payee" && !refund.fromApp ? { kind: "dashboard" } : { kind: "rien" };
}

/** Why a fee was refunded, in the order the admin page names them. */
export const REFUND_REASONS = [
  "annulation_professionnelle",
  "reservation_impossible",
  "berceo",
  "stripe",
] as const satisfies readonly RefundReason[];

/** The admin list's page size, like the journal's. */
export const PAYMENTS_PAGE_SIZE = 50;

/**
 * The `?statut=` value of the « À rembourser » filter on the admin list
 * (D-164): the fees a professional's cancellation left unrefunded (D-162).
 */
export const TO_REFUND = "a-rembourser";

/** Whether the admin list shows only the fees to refund: that exact value, nothing else. */
export function isToRefundFilter(statut: string | null | undefined): boolean {
  return statut === TO_REFUND;
}
