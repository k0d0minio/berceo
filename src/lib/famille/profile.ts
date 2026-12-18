import "server-only";

import { and, eq, sql } from "drizzle-orm";

import { bookings, careRequests, db, type FamilyProfile, familyProfiles, professionalProfiles, users } from "@/db";
import { deletedAtExactly } from "@/lib/auth/suspension";
import { findLocality, type Locality } from "@/lib/communes";
import { nightEnd } from "@/lib/demandes/night-end";
import { TIME_ZONE } from "@/lib/demandes/rules";
import { hasAddress } from "@/lib/reservations/rules";

import { accessNotesFor } from "./access-notes";
import type { ProfileValues } from "./validation";

/**
 * The only module that reads `family_profiles` (D-15). A test fails if any
 * other file under `src/` names the table, so the family's address can only
 * leave the database through a function declared here:
 *
 * - `ownFamilyProfile` — everything, for the family's own pages: her profile,
 *   and the prefill of a new request (demande-adresse-de-la-nuit).
 * - `adminFamilyProfile` — the address and the context line, for the
 *   founders' account page only (JAM-649).
 * - `familyCommune` — the commune only, for everything else (the space's home
 *   today; a request's commune and the search later).
 * - `bookingAddress` — the address of a confirmed booking, for the
 *   professional booked and nobody else (D-15, D-77): the request's own
 *   address, or the profile's, read live, for a request published before it
 *   had one. A booking never holds a copy. With it, the profile's access
 *   notes (JAM-652), only when the night is at the profile's address.
 * - `exportedFamilyProfile` — her whole row, for her own « Télécharger mes
 *   données » file only (JAM-949).
 *
 * A request's own address is `request-address.ts`'s.
 */

type OwnFamilyProfile = {
  locality: Locality | null;
  street: string | null;
  houseNumber: string | null;
  box: string | null;
  accessNotes: string | null;
  context: string | null;
};

type FamilyCommune = { ins: string; postcode: string; locality: string };

/** The columns `familyCommune` selects. No address column, ever: the tests hold it. */
export const communeColumns = {
  ins: familyProfiles.communeIns,
  postcode: familyProfiles.postcode,
  locality: familyProfiles.locality,
};

/** The family's whole profile, for her own pages only. Null before the first save. */
export async function ownFamilyProfile(userId: string): Promise<OwnFamilyProfile | null> {
  const [row] = await db
    .select()
    .from(familyProfiles)
    .where(eq(familyProfiles.userId, userId))
    .limit(1);
  if (!row) return null;

  return {
    // A locality the list no longer carries (a later merger) reads as unset, so
    // the form asks for it again rather than posting a value it would refuse.
    locality: findLocality(row.postcode, row.locality),
    street: row.street,
    houseNumber: row.houseNumber,
    box: row.box,
    accessNotes: row.accessNotes,
    context: row.context,
  };
}

/** The family's whole row, for her own data file only (JAM-949). Null before the first save. */
export async function exportedFamilyProfile(userId: string): Promise<FamilyProfile | null> {
  const [row] = await db.select().from(familyProfiles).where(eq(familyProfiles.userId, userId)).limit(1);
  return row ?? null;
}

/** The family's commune, without her address. Null while she has not saved one. */
export async function familyCommune(userId: string): Promise<FamilyCommune | null> {
  const [row] = await db
    .select(communeColumns)
    .from(familyProfiles)
    .where(eq(familyProfiles.userId, userId))
    .limit(1);
  return row ?? null;
}

export type BookingAddress = {
  street: string | null;
  houseNumber: string | null;
  box: string | null;
  postcode: string;
  locality: string;
  /** The profile's access notes, null when the night is at another address (JAM-652). */
  accessNotes: string | null;
};

/** The profile's columns `bookingAddress` selects: the address and its place, never the context line. */
export const bookingAddressColumns = {
  street: familyProfiles.street,
  houseNumber: familyProfiles.houseNumber,
  box: familyProfiles.box,
  postcode: familyProfiles.postcode,
  locality: familyProfiles.locality,
};

/** The profile's access notes (JAM-652): they leave only with the booking's address. */
export const bookingAccessNotesColumn = familyProfiles.accessNotes;

/** The request's columns `bookingAddress` selects: the night's address and its place. */
type AdminFamilyProfile = {
  street: string | null;
  houseNumber: string | null;
  box: string | null;
  postcode: string;
  locality: string;
  context: string | null;
};

/**
 * A family's address and context line, for the founders' account page only
 * (JAM-649, Q1: Jamie, 2026-12-03). The caller holds the admin gate. Null
 * before the first save.
 */
export async function adminFamilyProfile(userId: string): Promise<AdminFamilyProfile | null> {
  const [row] = await db
    .select({ ...bookingAddressColumns, context: familyProfiles.context })
    .from(familyProfiles)
    .where(eq(familyProfiles.userId, userId))
    .limit(1);
  return row ?? null;
}

export const nightAddressColumns = {
  street: careRequests.nightStreet,
  houseNumber: careRequests.nightHouseNumber,
  box: careRequests.nightBox,
  postcode: careRequests.postcode,
  locality: careRequests.locality,
};

/**
 * The night's address for the booking `bookingId`, only when the professional
 * whose user id is `professionalUserId` is the one booked, and only on a
 * confirmed garde whose night has not ended (D-110, `isAddressVisible` in
 * `src/lib/gardes/rules.ts`). Anyone else, a cancelled or finished garde, and
 * an unknown booking read null: the booking's own ownership is the gate. The
 * request's address wins. A request published before it had one reads the
 * profile's (demande-adresse-de-la-nuit).
 */
export async function bookingAddress(
  bookingId: string,
  professionalUserId: string,
): Promise<BookingAddress | null> {
  const [row] = await db
    .select({
      night: nightAddressColumns,
      profile: bookingAddressColumns,
      accessNotes: bookingAccessNotesColumn,
    })
    .from(bookings)
    .innerJoin(professionalProfiles, eq(professionalProfiles.id, bookings.profileId))
    .innerJoin(careRequests, eq(careRequests.id, bookings.requestId))
    .leftJoin(familyProfiles, eq(familyProfiles.userId, bookings.familyUserId))
    .where(
      and(
        eq(bookings.id, bookingId),
        eq(professionalProfiles.userId, professionalUserId),
        eq(bookings.status, "confirmee"),
        sql`${nightEnd(careRequests)} > (now() AT TIME ZONE ${TIME_ZONE})`,
      ),
    )
    .limit(1);
  if (!row) return null;
  const profile = row.profile ? { ...row.profile, accessNotes: row.accessNotes } : null;
  const shown = hasAddress(row.night) ? row.night : row.profile;
  if (!shown) return null;
  return { ...shown, accessNotes: accessNotesFor(shown, profile) };
}

/**
 * Saves the profile of the user `userId` — always the signed-in parent's id,
 * taken from the session by the caller, never from the form. The users row and
 * the profile row are written in one batch.
 */
export async function saveFamilyProfile(userId: string, values: ProfileValues): Promise<void> {
  const now = new Date();
  const profile = {
    communeIns: values.locality.ins,
    postcode: values.locality.postcode,
    locality: values.locality.locality,
    street: values.street,
    houseNumber: values.houseNumber,
    box: values.box,
    accessNotes: values.accessNotes,
    context: values.context,
    updatedAt: now,
  };

  await db.batch([
    db
      .update(users)
      .set({
        firstName: values.firstName,
        lastName: values.lastName,
        phone: values.phone,
        updatedAt: now,
      })
      .where(eq(users.id, userId)),
    db
      .insert(familyProfiles)
      .values({ userId, ...profile })
      .onConflictDoUpdate({ target: familyProfiles.userId, set: profile }),
  ]);
}

/**
 * A deletion's part here (back-office-admin, D-137): her profile, commune,
 * address, access notes and context line go, in the deletion's own batch and only if that
 * batch deleted her at `at`. Her requests keep their own commune.
 */
export function deletionForgetsFamilyProfile(userId: string, at: Date) {
  return db
    .delete(familyProfiles)
    .where(and(eq(familyProfiles.userId, userId), deletedAtExactly(userId, at)));
}
