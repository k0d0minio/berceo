import "server-only";

import type { User } from "@/db";
import { deleteAccount, reactivateAccount, suspendAccount, upcomingGardes } from "@/lib/admin/accounts";
import { fullName, type Person } from "@/lib/admin/journal";
import { confirmsLastName } from "@/lib/admin/rules";
import { endAtPeriodEnd } from "@/lib/abonnements/subscriptions";

import { mayActOnOwnAccount, ownActError, type OwnActResult } from "./rules";

/**
 * The account's own acts (JAM-651). Each one is a founder's act (D-134 to
 * D-137) with the holder as its author, so the journal names her and every
 * reader that holds a suspended account out holds a paused one out too:
 *
 * - The pause is a suspension with `suspended_by` her own id. It waits until
 *   no garde is to come or under way (held again in the update's SQL). Her
 *   waiting answers are withdrawn, her open requests cancelled, her sessions
 *   ended. She lifts it herself at her next sign-in (`resumeOwnAccount`).
 * - The deletion is the pause, then the founders' anonymisation, confirmed by
 *   her last name.
 * - A family's subscription stops renewing first: it ends with the period
 *   paid. If Stripe refuses, nothing else changes.
 */

function self(user: User): Person {
  return { id: user.id, name: fullName(user) };
}

/** A garde to come refuses the act before her subscription is touched; the suspension's SQL holds it again. */
async function hasUpcomingGarde(user: User): Promise<boolean> {
  return (await upcomingGardes(user.id)).length > 0;
}

async function stopRenewal(user: User, now: Date): Promise<boolean> {
  return user.role !== "parent" || endAtPeriodEnd(user.id, now);
}

/** « Suspendre mon compte ». The ids of the answers it declined come back, so each professional is told. */
export async function pauseOwnAccount(user: User, now: Date): Promise<OwnActResult> {
  if (!mayActOnOwnAccount(user.role)) return { ok: false, error: "generique" };
  if (await hasUpcomingGarde(user)) return { ok: false, error: "gardesAVenir" };
  if (!(await stopRenewal(user, now))) return { ok: false, error: "abonnement" };
  const result = await suspendAccount(user.id, self(user), now, { refuseUpcoming: true });
  return result.ok ? result : { ok: false, error: ownActError(result.error) };
}

/** « Réactiver mon compte », from the page her sign-in lands on while her own pause stands. */
export async function resumeOwnAccount(user: User, now: Date): Promise<boolean> {
  if (!mayActOnOwnAccount(user.role)) return false;
  const result = await reactivateAccount(user.id, self(user), now, { ownPause: true });
  return result.ok;
}

/** « Supprimer mon compte », confirmed by her last name. */
export async function deleteOwnAccount(user: User, typedLastName: unknown, now: Date): Promise<OwnActResult> {
  if (!mayActOnOwnAccount(user.role)) return { ok: false, error: "generique" };
  if (!confirmsLastName(typedLastName, user.lastName)) return { ok: false, error: "nomDifferent" };
  if (await hasUpcomingGarde(user)) return { ok: false, error: "gardesAVenir" };
  if (!(await stopRenewal(user, now))) return { ok: false, error: "abonnement" };

  const paused = await suspendAccount(user.id, self(user), now, { refuseUpcoming: true });
  if (!paused.ok) return { ok: false, error: ownActError(paused.error) };

  const deleted = await deleteAccount(user.id, typedLastName, self(user), now);
  if (!deleted.ok) {
    // Her pause stands; she can lift it at her next sign-in and try again.
    console.error("[compte] own deletion failed after the pause", { userId: user.id, error: deleted.error });
    return { ok: false, error: ownActError(deleted.error) };
  }
  return { ok: true, declined: paused.declined };
}
