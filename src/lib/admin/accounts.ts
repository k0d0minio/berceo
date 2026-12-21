import "server-only";

import { and, count, desc, eq, gt, inArray, isNull, or, sql, type SQL } from "drizzle-orm";
import { alias, type AnyPgColumn } from "drizzle-orm/pg-core";

import {
  bookings,
  careRequestApplications,
  careRequests,
  db,
  nightPasses,
  professionalCommunes,
  professionalDocuments,
  professionalProfiles,
  professionalReach,
  registrationFees,
  users,
  type AdminJournalEntry,
  type Profession,
  type ProfileStatus,
  type User,
  type UserRole,
} from "@/db";
import { deletedAtExactly, notSuspended, suspendedAtExactly } from "@/lib/auth/suspension";
import { noteOfUser, type Note } from "@/lib/avis/ratings";
import { communeName } from "@/lib/communes";
import { suspensionCancelsRequests, suspensionDeclinesAnswers } from "@/lib/demandes/requests";
import { deletionForgetsAvailability } from "@/lib/disponibilites/nights";
import { SPACES } from "@/lib/auth/routing";
import { deleteObject } from "@/lib/documents/storage";
import { sendEmail } from "@/lib/email/send";
import { accountSuspendedEmail, complementRequestedEmail, contactEmail } from "@/lib/email/templates";
import { deletionForgetsFamilyProfile, familyCommune } from "@/lib/famille/profile";
import { deletionForgetsRequestAddresses } from "@/lib/famille/request-address";
import { deletionForgetsFavourites } from "@/lib/favoris/favourites";
import { reopeningWithdrawsAnswers, suspensionWithdrawsAnswers } from "@/lib/reservations/answers";

import { fullName, journalFor, journalInsert, journalInsertAfter, journalInsertIf, type Person } from "./journal";
import { bookingCondition, nightColumns } from "./lists";
import {
  ANONYMISED,
  canRequestReverification,
  checkReason,
  FOLD_FROM,
  FOLD_TO,
  LIST_PAGE_SIZE,
  UUID,
  anonymisedEmail,
  checkContact,
  confirmsLastName,
  contactParagraphs,
  contactRefusal,
  deleteRefusal,
  reactivateRefusal,
  recentPaymentCutoff,
  searchTerms,
  suspendRefusal,
  type AccountRefusal,
  type ContactError,
  type ReasonError,
} from "./rules";

/**
 * The founders' accounts (back-office-admin, D-134 to D-138): the search, the
 * profile view, and the four acts on an account. The rules are in ./rules;
 * each write holds them again in its own SQL, and each act and its journal
 * entry commit together. The requests, answers, family profile and nights a
 * suspension or a deletion touches are written by the statements their own
 * modules export, inside this module's batch.
 */

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

export type AccountRow = Pick<
  User,
  "id" | "firstName" | "lastName" | "email" | "phone" | "role" | "suspendedAt" | "createdAt"
>;

const rowColumns = {
  id: users.id,
  firstName: users.firstName,
  lastName: users.lastName,
  email: users.email,
  phone: users.phone,
  role: users.role,
  suspendedAt: users.suspendedAt,
  createdAt: users.createdAt,
};

function folded(value: SQL | AnyPgColumn): SQL {
  return sql`translate(lower(${value}), ${FOLD_FROM}, ${FOLD_TO})`;
}

/** `%text%` for LIKE, with LIKE's own characters taken literally. */
function contains(text: string): string {
  return `%${text.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

/**
 * The accounts the search box finds (exported for its test): first name, last
 * name, « prénom nom » and e-mail, folded; the phone by its digits. A deleted
 * account is never found.
 */
function searchCondition(raw: string | undefined): SQL | undefined {
  const terms = searchTerms(raw);
  const alive = isNull(users.deletedAt);
  if (!terms) return alive;
  const text = contains(terms.text);
  const matches = [
    sql`${folded(users.firstName)} like ${text}`,
    sql`${folded(users.lastName)} like ${text}`,
    sql`${folded(sql`${users.firstName} || ' ' || ${users.lastName}`)} like ${text}`,
    sql`lower(${users.email}) like ${text}`,
  ];
  if (terms.digits) {
    matches.push(sql`regexp_replace(coalesce(${users.phone}, ''), '\\D', '', 'g') like ${contains(terms.digits)}`);
  }
  return and(alive, or(...matches));
}

/** One page of the search, the newest accounts first. */
export async function searchAccounts(
  raw: string | undefined,
  page: number,
  role: UserRole | null = null,
): Promise<{ rows: AccountRow[]; pages: number }> {
  const where = and(searchCondition(raw), role ? eq(users.role, role) : undefined);
  const [rows, [total]] = await Promise.all([
    db
      .select(rowColumns)
      .from(users)
      .where(where)
      .orderBy(desc(users.createdAt), desc(users.id))
      .limit(LIST_PAGE_SIZE)
      .offset((page - 1) * LIST_PAGE_SIZE),
    db.select({ n: count() }).from(users).where(where),
  ]);
  return { rows, pages: Math.max(1, Math.ceil(total.n / LIST_PAGE_SIZE)) };
}

/** « Comptes récents » on the overview: how many accounts it lists. */
const RECENT_ACCOUNTS = 5;

/** The newest accounts, newest first; a deleted account is never listed, as in the search. */
export async function recentAccounts(): Promise<Pick<AccountRow, "id" | "firstName" | "lastName" | "role" | "createdAt">[]> {
  return db
    .select({
      id: users.id,
      firstName: users.firstName,
      lastName: users.lastName,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(isNull(users.deletedAt))
    .orderBy(desc(users.createdAt), desc(users.id))
    .limit(RECENT_ACCOUNTS);
}

/**
 * The overview's « Paiements récents »: the night passes and the registration
 * fees paid after the cutoff. A row with no `paid_at` (waived, unpaid) is never counted.
 */
export async function recentPaymentCount(now: Date): Promise<number> {
  const since = recentPaymentCutoff(now);
  const [[passes], [fees]] = await Promise.all([
    db.select({ n: count() }).from(nightPasses).where(gt(nightPasses.paidAt, since)),
    db.select({ n: count() }).from(registrationFees).where(gt(registrationFees.paidAt, since)),
  ]);
  return (passes?.n ?? 0) + (fees?.n ?? 0);
}

/** One payment the overview's « Paiements récents » counts: a night pass or a registration fee. */
export type RecentPayment = {
  id: string;
  kind: "nuit" | "inscription";
  paidAt: Date;
  /** In cents; null when the row holds none. */
  amountTotal: number | null;
  /** Who paid; null for an account deleted since. */
  user: { id: string; firstName: string; lastName: string } | null;
};

/** The payments `recentPaymentCount` counts, the same two reads with the same condition, newest first. */
export async function recentPayments(now: Date): Promise<RecentPayment[]> {
  const since = recentPaymentCutoff(now);
  const [passes, fees] = await Promise.all([
    db
      .select({
        id: nightPasses.id,
        paidAt: nightPasses.paidAt,
        amountTotal: nightPasses.amountTotal,
        userId: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
      })
      .from(nightPasses)
      .leftJoin(users, eq(users.id, nightPasses.userId))
      .where(gt(nightPasses.paidAt, since)),
    db
      .select({
        id: registrationFees.id,
        paidAt: registrationFees.paidAt,
        amountTotal: registrationFees.amountTotal,
        userId: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
      })
      .from(registrationFees)
      .leftJoin(users, eq(users.id, registrationFees.userId))
      .where(gt(registrationFees.paidAt, since)),
  ]);
  const rows = (kind: RecentPayment["kind"], list: typeof passes): RecentPayment[] =>
    list.flatMap((row) =>
      row.paidAt
        ? [
            {
              id: row.id,
              kind,
              paidAt: row.paidAt,
              amountTotal: row.amountTotal,
              user: row.userId ? { id: row.userId, firstName: row.firstName ?? "", lastName: row.lastName ?? "" } : null,
            },
          ]
        : [],
    );
  return [...rows("nuit", passes), ...rows("inscription", fees)].sort((x, y) => y.paidAt.getTime() - x.paidAt.getTime());
}

const otherUser = alias(users, "other_user");
const professionalUser = alias(users, "professional_user");

type UpcomingGarde = {
  bookingId: string;
  nightDate: string;
  /** The garde's start: the start the two sides agreed on (JAM-306). */
  startTime: string;
  /** The start the family asked for, when the booked answer proposed another (JAM-306, JAM-350). */
  requestedStartTime?: string | null;
  /** The other side's name and phone, for the founders to call (D-134). */
  other: { name: string; phone: string | null };
};

/** Her gardes still to come or under way, on either side, nearest first. */
export async function upcomingGardes(userId: string): Promise<UpcomingGarde[]> {
  if (!UUID.test(userId)) return [];
  const rows = await db
    .select({
      bookingId: bookings.id,
      // The night with the family's own start (JAM-350): `lists.ts` names the record column.
      ...nightColumns,
      familyUserId: bookings.familyUserId,
      familyFirst: otherUser.firstName,
      familyLast: otherUser.lastName,
      familyPhone: otherUser.phone,
      professionalFirst: professionalUser.firstName,
      professionalLast: professionalUser.lastName,
      professionalPhone: professionalUser.phone,
    })
    .from(bookings)
    .innerJoin(careRequests, eq(careRequests.id, bookings.requestId))
    .innerJoin(otherUser, eq(otherUser.id, bookings.familyUserId))
    .innerJoin(professionalProfiles, eq(professionalProfiles.id, bookings.profileId))
    .innerJoin(professionalUser, eq(professionalUser.id, professionalProfiles.userId))
    .where(bookingCondition("en-cours", userId))
    .orderBy(careRequests.nightDate, careRequests.startTime);
  return rows.map((row) => {
    const isFamily = row.familyUserId === userId;
    return {
      bookingId: row.bookingId,
      nightDate: row.nightDate,
      startTime: row.startTime,
      requestedStartTime: row.requestedStartTime,
      other: isFamily
        ? { name: fullName({ firstName: row.professionalFirst, lastName: row.professionalLast }), phone: row.professionalPhone }
        : { name: fullName({ firstName: row.familyFirst, lastName: row.familyLast }), phone: row.familyPhone },
    };
  });
}

type AccountView = {
  user: Pick<
    User,
    | "id"
    | "firstName"
    | "lastName"
    | "email"
    | "phone"
    | "role"
    | "createdAt"
    | "suspendedAt"
    | "deletedAt"
  >;
  /** A family's commune, never her address (D-15). */
  commune: string | null;
  professional: {
    profileId: string;
    status: ProfileStatus;
    /** Her file's last decision, for the guard of « Demander une nouvelle vérification » (JAM-943). */
    reviewedAt: Date | null;
    profession: Profession | null;
    nightRateEur: number | null;
    /** Her radius around her communes (profil-zone-rayon-saisie). */
    zoneRadiusKm: number;
    zoneWholeBelgium: boolean;
    communes: string[];
    note: Note;
  } | null;
  counts: { requests: number; answers: number; bookings: number };
  upcoming: UpcomingGarde[];
  journal: AdminJournalEntry[];
};

/** « Voir le profil »: one account as the founders read it, or null. */
export async function accountView(userId: string): Promise<AccountView | null> {
  if (!UUID.test(userId)) return null;
  const [user] = await db
    .select({
      id: users.id,
      firstName: users.firstName,
      lastName: users.lastName,
      email: users.email,
      phone: users.phone,
      role: users.role,
      createdAt: users.createdAt,
      suspendedAt: users.suspendedAt,
      deletedAt: users.deletedAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!user) return null;

  const [profile] =
    user.role === "professionnel"
      ? await db
          .select({
            profileId: professionalProfiles.id,
            status: professionalProfiles.status,
            reviewedAt: professionalProfiles.reviewedAt,
            profession: professionalProfiles.profession,
            nightRateEur: professionalProfiles.nightRateEur,
            zoneRadiusKm: professionalProfiles.zoneRadiusKm,
            zoneWholeBelgium: professionalProfiles.zoneWholeBelgium,
          })
          .from(professionalProfiles)
          .where(eq(professionalProfiles.userId, userId))
          .limit(1)
      : [];

  const [commune, communes, note, [requests], [answers], [booked], upcoming, journal] = await Promise.all([
    user.role === "parent" && !user.deletedAt ? familyCommune(userId) : Promise.resolve(null),
    profile
      ? db
          .select({ ins: professionalCommunes.communeIns })
          .from(professionalCommunes)
          .where(eq(professionalCommunes.profileId, profile.profileId))
      : Promise.resolve([] as { ins: string }[]),
    profile ? noteOfUser(userId) : Promise.resolve(null),
    db.select({ n: count() }).from(careRequests).where(eq(careRequests.familyUserId, userId)),
    profile
      ? db
          .select({ n: count() })
          .from(careRequestApplications)
          .where(eq(careRequestApplications.profileId, profile.profileId))
      : Promise.resolve([{ n: 0 }]),
    db.select({ n: count() }).from(bookings).where(bookingCondition(null, userId)),
    upcomingGardes(userId),
    journalFor(userId),
  ]);

  return {
    user,
    commune: commune ? `${commune.postcode} ${commune.locality}` : null,
    professional:
      profile && note
        ? {
            ...profile,
            communes: communes.map((c) => communeName(c.ins) ?? c.ins),
            note,
          }
        : null,
    counts: { requests: requests.n, answers: answers.n, bookings: booked.n },
    upcoming,
    journal,
  };
}

// ---------------------------------------------------------------------------
// The acts
// ---------------------------------------------------------------------------

type Facts = {
  id: string;
  authUserId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  suspendedAt: Date | null;
  deletedAt: Date | null;
};

async function facts(userId: string): Promise<Facts | null> {
  if (!UUID.test(userId)) return null;
  const [row] = await db
    .select({
      id: users.id,
      authUserId: users.authUserId,
      firstName: users.firstName,
      lastName: users.lastName,
      email: users.email,
      role: users.role,
      suspendedAt: users.suspendedAt,
      deletedAt: users.deletedAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return row ?? null;
}

export type ActResult =
  | { ok: true }
  | { ok: false; error: AccountRefusal | "introuvable" | "generique" };

type SuspendResult = (ActResult & { ok: false }) | { ok: true; declined: string[] };

/**
 * « Suspendre le compte » (D-134), in one transaction: the account marked
 * suspended, her waiting answers withdrawn, her open requests cancelled and
 * the answers on them declined, and the journal entry; each statement takes
 * effect only if the first did. Her confirmed gardes are not touched. The ids
 * of the declined answers come back so each professional is told; her open
 * sessions are ended after the commit (`currentUser()` refuses her anyway).
 */
export async function suspendAccount(
  userId: string,
  admin: Person,
  now: Date,
  options: { refuseUpcoming?: boolean; reason?: string } = {},
): Promise<SuspendResult> {
  const account = await facts(userId);
  if (!account) return { ok: false, error: "introuvable" };
  const refused = suspendRefusal(account);
  if (refused) return { ok: false, error: refused };
  // Her own pause (JAM-651) waits until no garde is to come or under way; a founder's does not.
  if (options.refuseUpcoming && (await upcomingGardes(userId)).length > 0) return { ok: false, error: "gardesAVenir" };

  let declined: string[];
  try {
    const [suspended, , , declinedRows] = await db.batch([
      db
        .update(users)
        .set({ suspendedAt: now, suspendedBy: admin.id, updatedAt: now })
        .where(
          and(
            eq(users.id, userId),
            isNull(users.suspendedAt),
            isNull(users.deletedAt),
            sql`${users.role} <> 'admin'`,
            options.refuseUpcoming
              ? sql`not exists (
                  select 1 from ${bookings} join ${careRequests} on ${careRequests.id} = ${bookings.requestId}
                  where ${bookingCondition("en-cours", userId)}
                )`
              : undefined,
          ),
        )
        .returning({ id: users.id }),
      suspensionWithdrawsAnswers(userId, now),
      suspensionCancelsRequests(userId, now),
      suspensionDeclinesAnswers(userId, now),
      journalInsertIf(
        { action: "compte_suspendu", subject: { id: userId, name: fullName(account) }, admin, at: now, detail: options.reason ?? null },
        suspendedAtExactly(userId, now),
      ),
    ]);
    if (suspended.length === 0) {
      // Another founder acted first: say what the account is now.
      const current = await facts(userId);
      const again = current && suspendRefusal(current);
      if (again) return { ok: false, error: again };
      if (options.refuseUpcoming && (await upcomingGardes(userId)).length > 0) return { ok: false, error: "gardesAVenir" };
      return { ok: false, error: "generique" };
    }
    declined = declinedRows.map((row) => row.id);
  } catch (error) {
    console.error("[admin] account not suspended", { userId, error });
    return { ok: false, error: "generique" };
  }

  await endSessions(account.authUserId);
  return { ok: true, declined };
}

/**
 * The e-mail that tells a suspended account why (JAM-942): from Berceo's
 * sender, an answer to the founder's own address. The suspension stands
 * whatever happens here; a refused send is logged, as for the decisions' e-mails.
 */
export async function notifySuspension(
  userId: string,
  reason: string,
  admin: { email: string },
  siteUrl: string,
  at: Date,
): Promise<void> {
  try {
    const account = await facts(userId);
    if (!account) throw new Error("account not found");
    const email = accountSuspendedEmail({ siteUrl, prenom: account.firstName, reason });
    await sendEmail(account.email, email, `suspension-${userId}-${at.toISOString()}`, { replyTo: admin.email });
  } catch (error) {
    console.error("[admin] suspension e-mail not sent", { userId, error });
  }
}

/**
 * Her Neon Auth sessions, deleted where Neon Auth keeps them. Best effort: the
 * suspension stands without it, since every page reads her row first.
 */
async function endSessions(authUserId: string): Promise<void> {
  try {
    await db.execute(sql`delete from neon_auth.session where "userId"::text = ${authUserId}`);
  } catch (error) {
    console.error("[admin] sessions not ended after a suspension", { error });
  }
}

/**
 * « Réactiver le compte » (D-135): the suspension lifted and the entry written, in one statement.
 * `ownPause` (JAM-651) lifts only a pause the account made itself, never a founder's suspension.
 */
export async function reactivateAccount(
  userId: string,
  admin: Person,
  now: Date,
  options: { ownPause?: boolean } = {},
): Promise<ActResult> {
  const account = await facts(userId);
  if (!account) return { ok: false, error: "introuvable" };
  const refused = reactivateRefusal(account);
  if (refused) return { ok: false, error: refused };

  try {
    const result = await journalInsertAfter(
      sql`lifted as (
        update ${users}
        set suspended_at = null, suspended_by = null, updated_at = ${now.toISOString()}::timestamptz
        where id = ${userId} and suspended_at is not null and deleted_at is null and role <> 'admin'
          ${options.ownPause ? sql`and suspended_by = ${userId}` : sql``}
        returning id
      )`,
      "lifted",
      { action: "compte_reactive", subject: { id: sql`lifted.id`, name: fullName(account) }, admin, at: now },
    );
    return result.rows.length > 0 ? { ok: true } : { ok: false, error: "nonSuspendu" };
  } catch (error) {
    console.error("[admin] account not reactivated", { userId, error });
    return { ok: false, error: "generique" };
  }
}

export type ReverificationResult =
  | { ok: true; email: "envoye" | "echec" }
  | { ok: false; error: AccountRefusal | ReasonError | "introuvable" | "traite" | "generique" };

/**
 * « Demander une nouvelle vérification » (JAM-943): a validated file back to
 * `complement_demande` with the reason, the journal entry in the same
 * statement, her waiting answers withdrawn in the same batch (her confirmed
 * gardes are not touched), then the complément e-mail, once per entry. The
 * file must still be as the page showed it (`expected`, as `decide` holds it),
 * in the SQL too; else `traite`, no entry and no e-mail. The caller has
 * checked the role.
 */
export async function requestReverification(
  userId: string,
  reason: unknown,
  expected: { status: ProfileStatus; reviewedAt: string | null },
  admin: Person,
  siteUrl: string,
): Promise<ReverificationResult> {
  const checked = checkReason(reason);
  if (!checked.ok) return { ok: false, error: checked.error };
  const account = await facts(userId);
  if (!account) return { ok: false, error: "introuvable" };
  const refused = suspendRefusal(account);
  if (refused) return { ok: false, error: refused };

  const [file] = await db
    .select({ id: professionalProfiles.id, status: professionalProfiles.status, reviewedAt: professionalProfiles.reviewedAt })
    .from(professionalProfiles)
    .where(eq(professionalProfiles.userId, userId))
    .limit(1);
  if (
    !file ||
    !canRequestReverification(account, file.status) ||
    expected.status !== "valide" ||
    file.status !== expected.status ||
    (file.reviewedAt?.toISOString() ?? null) !== expected.reviewedAt
  ) {
    return { ok: false, error: "traite" };
  }

  const at = new Date();
  const now = at.toISOString();
  let journalId: string | undefined;
  try {
    const [entry] = await db.batch([
      journalInsertAfter(
        sql`reopened as (
          update ${professionalProfiles}
          set status = 'complement_demande'::profile_status, review_reason = ${checked.value}::text,
              reviewed_at = ${now}::timestamptz, updated_at = ${now}::timestamptz
          where id = ${file.id}::uuid
            and status = 'valide'::profile_status
            and reviewed_at is not distinct from ${expected.reviewedAt}::timestamptz
            and ${notSuspended(professionalProfiles.userId)}
          returning user_id
        )`,
        "reopened",
        {
          action: "nouvelle_verification_demandee",
          subject: { id: sql`reopened.user_id`, name: fullName(account) },
          admin,
          detail: checked.value,
          at,
        },
      ),
      reopeningWithdrawsAnswers(file.id, at),
    ]);
    journalId = entry.rows[0]?.id;
  } catch (error) {
    console.error("[admin] new verification not recorded", { userId, error });
    return { ok: false, error: "generique" };
  }
  if (!journalId) return { ok: false, error: "traite" };

  const email = complementRequestedEmail({
    siteUrl,
    prenom: account.firstName,
    reason: checked.value,
    url: `${siteUrl}${SPACES.professionnel}/profil`,
  });
  try {
    await sendEmail(account.email, email, `reverification-${journalId}`);
  } catch (error) {
    console.error("[admin] new verification e-mail not sent", { userId, journalId, error });
    return { ok: true, email: "echec" };
  }
  return { ok: true, email: "envoye" };
}

export type DeleteResult = ActResult | { ok: false; error: "nomDifferent" };

/**
 * « Supprimer le compte » (D-136, D-137): anonymisation, never a removed row.
 * One transaction: the row renamed « Compte supprimé » with a dead address and
 * no phone, her family profile and the addresses of her requests, her
 * profile's personal fields and her radius, her communes, her reach and nights gone, her marks of a favourite and the marks on her profile gone, her Neon Auth identity deleted (its sessions and accounts go
 * with it), and the journal entry under the name she had. Then her files leave
 * the bucket, each object before its row; whatever fails there stays listed
 * and the daily purge finishes it.
 */
export async function deleteAccount(
  userId: string,
  typedLastName: unknown,
  admin: Person,
  now: Date,
): Promise<DeleteResult> {
  const account = await facts(userId);
  if (!account) return { ok: false, error: "introuvable" };
  const upcoming = await upcomingGardes(userId);
  const refused = deleteRefusal(account, upcoming.length);
  if (refused) return { ok: false, error: refused };
  if (!confirmsLastName(typedLastName, account.lastName)) return { ok: false, error: "nomDifferent" };

  const deleted = deletedAtExactly(userId, now);
  const ownProfile = db
    .select({ id: professionalProfiles.id })
    .from(professionalProfiles)
    .where(eq(professionalProfiles.userId, userId));
  try {
    const [anonymised] = await db.batch([
      db
        .update(users)
        .set({
          firstName: ANONYMISED.firstName,
          lastName: ANONYMISED.lastName,
          email: anonymisedEmail(userId),
          phone: null,
          deletedAt: now,
          updatedAt: now,
        })
        .where(
          and(
            eq(users.id, userId),
            sql`${users.suspendedAt} is not null`,
            isNull(users.deletedAt),
            sql`${users.role} <> 'admin'`,
            sql`not exists (
              select 1 from ${bookings} join ${careRequests} on ${careRequests.id} = ${bookings.requestId}
              where ${bookingCondition("en-cours", userId)}
            )`,
          ),
        )
        .returning({ id: users.id }),
      deletionForgetsFamilyProfile(userId, now),
      deletionForgetsRequestAddresses(userId, now),
      db
        .update(professionalProfiles)
        .set({
          bio: null,
          inamiNumber: null,
          formationsComplementaires: null,
          reviewReason: null,
          zoneRadiusKm: 0,
          zoneWholeBelgium: false,
          updatedAt: now,
        })
        .where(and(eq(professionalProfiles.userId, userId), deleted)),
      db.delete(professionalCommunes).where(and(inArray(professionalCommunes.profileId, ownProfile), deleted)),
      db.delete(professionalReach).where(and(inArray(professionalReach.profileId, ownProfile), deleted)),
      deletionForgetsAvailability(userId, now),
      deletionForgetsFavourites(userId, now),
      db.execute(sql`delete from neon_auth."user" where id::text = ${account.authUserId} and ${deleted}`),
      journalInsertIf(
        { action: "compte_supprime", subject: { id: userId, name: fullName(account) }, admin, at: now },
        deleted,
      ),
    ]);
    if (anonymised.length === 0) {
      // Something changed since the check (a garde booked, another founder): say what.
      const again = await facts(userId);
      const refusal = again ? deleteRefusal(again, (await upcomingGardes(userId)).length) : "introuvable";
      return { ok: false, error: refusal ?? "generique" };
    }
  } catch (error) {
    console.error("[admin] account not deleted", { userId, error });
    return { ok: false, error: "generique" };
  }

  await forgetFiles(userId);
  return { ok: true };
}

/**
 * A deleted account's files out of the bucket (D-41: a file lives only while
 * the account does), each object before its row, as the purge does. A failure
 * leaves the row, and the daily purge, which lists deleted accounts too,
 * finishes it.
 */
async function forgetFiles(userId: string): Promise<void> {
  const files = await db
    .select({ id: professionalDocuments.id, storageKey: professionalDocuments.storageKey })
    .from(professionalDocuments)
    .innerJoin(professionalProfiles, eq(professionalProfiles.id, professionalDocuments.profileId))
    .where(eq(professionalProfiles.userId, userId));
  for (const file of files) {
    try {
      await deleteObject(file.storageKey);
      await db.delete(professionalDocuments).where(eq(professionalDocuments.id, file.id));
    } catch (error) {
      console.error("[admin] deleted account's file left for the purge", { userId, fileId: file.id, error });
    }
  }
}

export type ContactResult =
  | { ok: true }
  | { ok: false; error: AccountRefusal | "introuvable" | "envoi" }
  | { ok: false; errors: Partial<Record<"subject" | "message", ContactError>> };

/**
 * « Contacter l'utilisateur » (D-138): her e-mail from Berceo's sender, an
 * answer to the founder's own address. The entry, with the subject only, is
 * written once the e-mail has left; a refused send writes nothing.
 */
export async function contactAccount(
  userId: string,
  input: { subject?: unknown; message?: unknown },
  admin: Person & { email: string },
  siteUrl: string,
  sendId: string,
): Promise<ContactResult> {
  const account = await facts(userId);
  if (!account) return { ok: false, error: "introuvable" };
  const refused = contactRefusal(account);
  if (refused) return { ok: false, error: refused };
  const checked = checkContact(input);
  if (!checked.ok) return { ok: false, errors: checked.errors };

  const email = contactEmail({
    siteUrl,
    prenom: account.firstName,
    subject: checked.value.subject,
    paragraphs: contactParagraphs(checked.value.message),
  });
  try {
    await sendEmail(account.email, email, `contact-${sendId}`, { replyTo: admin.email });
  } catch (error) {
    console.error("[admin] contact e-mail not sent", { userId, error });
    return { ok: false, error: "envoi" };
  }

  try {
    await journalInsert({
      action: "utilisateur_contacte",
      subject: { id: userId, name: fullName(account) },
      admin: { id: admin.id, name: admin.name },
      detail: checked.value.subject,
    });
  } catch (error) {
    // The e-mail left: say so rather than invite a second send.
    console.error("[admin] contact e-mail sent but not journaled", { userId, error });
  }
  return { ok: true };
}
