import "server-only";

import { and, eq, inArray, isNull, ne, sql, type AnyColumn, type SQL } from "drizzle-orm";

import { credits, creditSpends, db, type CreditOrigin } from "@/db";
import { UUID } from "@/lib/demandes/requests";

/**
 * Every read and write of `credits` (credits-registre). Since JAM-623 the
 * family pays no service fee, so no credit is issued, granted or spent: the
 * statements left serve the fees paid before it. A fee paid in part with a
 * credit confirms its held part once paid, and gives it back when its Checkout
 * closes unpaid or the fee is refunded (`src/lib/paiements/payments.ts`,
 * credits-au-paiement). The founders read a garde's credit on « Signalements »
 * (`gardeCredits`). Only this folder and the schema name the two tables
 * (`isolation.test.ts`).
 */

// ---------------------------------------------------------------------------
// The credit pays a fee (credits-au-paiement)
// ---------------------------------------------------------------------------

/**
 * Confirms the takes an open Checkout held, once the fee is paid: for the
 * batch that marks the fee `payee`, after that update.
 */
export function confirmHoldStatement(paymentId: string, now: Date): SQL {
  const at = now.toISOString();
  return sql`
    update credit_spends
    set status = 'confirmee', updated_at = ${at}::timestamptz
    where payment_id = ${paymentId} and status = 'reservee'
      and exists (select 1 from payments p where p.id = ${paymentId} and p.status = 'payee')
    returning id
  `;
}

/**
 * Gives a fee's credit part back to its credits: each take not yet released
 * becomes `liberee` and its cents leave its credit's spent amount. Only once
 * the fee closed unpaid or was refunded (any status but `en_attente` and
 * `payee`), so it runs after the update that wrote that status. Safe to
 * repeat: a released take is never released twice. A credit that expired or
 * was voided meanwhile gets its cents back and still pays nothing.
 * `payment` is an SQL expression for the fee's id.
 */
function releaseStatement(payment: SQL, now: Date): SQL {
  const at = now.toISOString();
  return sql`
    with fee as (
      select p.id from payments p
      where p.id in (${payment}) and p.status not in ('en_attente', 'payee')
    ), freed as (
      update credit_spends s
      set status = 'liberee', updated_at = ${at}::timestamptz
      from fee
      where s.payment_id = fee.id and s.status <> 'liberee'
      returning s.credit_id, s.cents
    )
    update credits c
    set spent_cents = c.spent_cents - freed.cents, updated_at = ${at}::timestamptz
    from freed
    where c.id = freed.credit_id
    returning c.id
  `;
}

/** `releaseStatement` for the fee `paymentId`. */
export function releaseHoldStatement(paymentId: string, now: Date): SQL {
  return releaseStatement(sql`${paymentId}::uuid`, now);
}

/** `releaseStatement` for the fees of the Checkout `sessionId`: one, or each night of a regular request (JAM-302). */
export function releaseHoldOfSessionStatement(sessionId: string, now: Date): SQL {
  return releaseStatement(sql`select id from payments where stripe_session_id = ${sessionId}`, now);
}

/**
 * Whether the fee `paymentId` still holds its whole credit part: its takes
 * not released add up to `creditCents`. A fee whose Checkout closed and then
 * turned out paid holds nothing any more, and books nothing (the fee refunds).
 */
export async function creditPartHeld(paymentId: string, creditCents: number): Promise<boolean> {
  if (creditCents === 0) return true;
  const [row] = await db
    .select({ held: sql<number>`coalesce(sum(${creditSpends.cents}), 0)::integer` })
    .from(creditSpends)
    .where(and(eq(creditSpends.paymentId, paymentId), ne(creditSpends.status, "liberee")));
  return (row?.held ?? 0) === creditCents;
}

// ---------------------------------------------------------------------------
// The end of a garde (annulations-table)
// ---------------------------------------------------------------------------

export type GardeCredit = { amountCents: number; expiresAt: Date; origin: CreditOrigin };

/**
 * The live credit of each of these gardes, by booking id, issued before
 * JAM-623: the founders' « Signalements » reads it. A voided credit is not one.
 */
export async function gardeCredits(bookingIds: string[]): Promise<Map<string, GardeCredit>> {
  const ids = bookingIds.filter((id) => UUID.test(id));
  if (ids.length === 0) return new Map();
  const rows = await db
    .select({
      bookingId: credits.bookingId,
      amountCents: credits.amountCents,
      expiresAt: credits.expiresAt,
      origin: credits.origin,
    })
    .from(credits)
    .where(and(inArray(credits.bookingId, ids), isNull(credits.voidedAt)));
  return new Map(rows.flatMap(({ bookingId, ...credit }) => (bookingId ? [[bookingId, credit] as const] : [])));
}

/**
 * Whether the fee `paymentId` became a live credit, as a condition for the
 * fee's own statements (`src/lib/paiements/payments.ts`): « À rembourser »
 * leaves such a fee out, and the founders' refund refuses it, so a fee is
 * never both credited and refunded.
 */
export function feeHasLiveCredit(paymentId: AnyColumn | string): SQL<boolean> {
  return sql<boolean>`exists (select 1 from credits lc where lc.payment_id = ${paymentId} and lc.voided_at is null)`;
}
