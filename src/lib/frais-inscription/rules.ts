import type { ProfileStatus, RegistrationFeeStatus } from "@/db/schema";
import { PROFESSIONAL_REQUESTS_PATH } from "@/lib/demandes/paths";
import { AVAILABILITY_PATH } from "@/lib/disponibilites/paths";
import { PROFESSIONAL_MESSAGES_PATH } from "@/lib/messagerie/paths";
import { PROFESSIONAL_BOOKINGS_PATH } from "@/lib/reservations/paths";

/*
 * The professional's registration fee (JAM-630): the pure rules. She pays it
 * once, after the founders validate her file (answer Q1, Jamie, 2026-12-01).
 * A professional who sent her file before the fee existed is exempt (answer
 * Q3): the migration gives her a `dispensee` row.
 */

/** The environment variable that holds the fee's Stripe price (14,90 €). Never in git. */
export const FEE_PRICE_ENV = "STRIPE_PRICE_INSCRIPTION_PRO";

/** The `kind` metadata on the fee's Checkout: the webhook routes the session by it. */
export const FEE_SESSION_KIND = "inscription_pro";

/** The statuses that settle the fee: paid, or exempt. */
export const SETTLED: readonly RegistrationFeeStatus[] = ["payee", "dispensee"];

export function isSettled(status: RegistrationFeeStatus): boolean {
  return SETTLED.includes(status);
}

/**
 * Whether she owes the fee now: her file is validated and no row of hers is
 * settled. A file that is not validated owes nothing yet: those pages keep
 * their own « not validated » answers.
 */
export function feeOwed(profileStatus: ProfileStatus | null, statuses: readonly RegistrationFeeStatus[]): boolean {
  return profileStatus === "valide" && !statuses.some(isSettled);
}

/** The parts of her space the fee opens: the requests, the gardes, the availability and the messages. */
export const FEE_GATED_PATHS: readonly string[] = [
  PROFESSIONAL_REQUESTS_PATH,
  PROFESSIONAL_BOOKINGS_PATH,
  AVAILABILITY_PATH,
  PROFESSIONAL_MESSAGES_PATH,
];

/** Whether a pathname is one of the parts the fee opens, or below one. */
export function isFeeGated(pathname: string): boolean {
  return FEE_GATED_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

/** Whether a Checkout is the fee's, read from the metadata `startFee` puts on it. */
export function isFeeSession(session: { mode?: string | null; metadata?: Record<string, string> | null }): boolean {
  return session.mode === "payment" && session.metadata?.kind === FEE_SESSION_KIND;
}

/** The fee's state on the founders' pages: paid (with its date), exempt, or not paid. */
export type AdminFeeState = { kind: "payee"; paidAt: Date } | { kind: "dispensee" } | { kind: "nonPayee" };

export function adminFeeState(
  rows: readonly { status: RegistrationFeeStatus; paidAt: Date | null }[],
): AdminFeeState {
  const paid = rows.find((row) => row.status === "payee" && row.paidAt);
  if (paid?.paidAt) return { kind: "payee", paidAt: paid.paidAt };
  if (rows.some((row) => row.status === "dispensee")) return { kind: "dispensee" };
  return { kind: "nonPayee" };
}
