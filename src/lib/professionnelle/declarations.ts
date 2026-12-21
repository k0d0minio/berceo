import "server-only";

import { desc, eq } from "drizzle-orm";

import { bookings, conversations, db, professionalDeclarations, professionalProfiles } from "@/db";

import { PROFESSIONAL_MESSAGES_PATH } from "@/lib/messagerie/paths";
import { professionalBooking } from "@/lib/reservations/bookings";
import { PROFESSIONAL_BOOKINGS_PATH } from "@/lib/reservations/paths";

import { isInDeclarationsGrace, needsNewDeclarations } from "./rules";

/**
 * Whether her file must accept the declarations again before her space opens
 * (`needsNewDeclarations`): one read of her status and the version of her last
 * acceptance. A user with no profile row has nothing to renew.
 */
export async function mustRenewDeclarations(userId: string): Promise<boolean> {
  const [row] = await renewalQuery(userId);
  return row ? needsNewDeclarations(row.status, row.version) : false;
}

/**
 * `mustRenewDeclarations`' statement for her user, built and not run: her
 * status and the version of her latest acceptance. A left join, not a `sql`
 * subquery: in a single-table select Drizzle renders a column inside a `sql`
 * field by its bare name, so `profile_id = id` compared two columns of
 * `professional_declarations` and every submitted file looped on the
 * re-acceptance page (triage/professionnelle-declarations-boucle). The join
 * qualifies both sides. The newest acceptance comes first, and a profile with
 * no acceptance yet reads one row with a null version.
 */
export function renewalQuery(userId: string) {
  return db
    .select({ status: professionalProfiles.status, version: professionalDeclarations.version })
    .from(professionalProfiles)
    .leftJoin(professionalDeclarations, eq(professionalDeclarations.profileId, professionalProfiles.id))
    .where(eq(professionalProfiles.userId, userId))
    .orderBy(desc(professionalDeclarations.acceptedAt))
    .limit(1);
}

/** The id in `${base}/<id>` when `pathname` is exactly that page, else null. */
function idUnder(base: string, pathname: string): string | null {
  if (!pathname.startsWith(`${base}/`)) return null;
  const id = pathname.slice(base.length + 1);
  return id && !id.includes("/") ? id : null;
}

/**
 * Whether the page at `pathname` stays open to her although her declarations
 * are old: her own garde of the next 24 hours (`isInDeclarationsGrace`), and
 * that booking's conversation. The booking is always read through
 * `professionalBooking(userId, id)`, so another professional's garde never
 * counts, and only these two pages are asked.
 */
export async function declarationsGrace(userId: string, pathname: string): Promise<boolean> {
  const gardeId = idUnder(PROFESSIONAL_BOOKINGS_PATH, pathname);
  const conversationId = gardeId ? null : idUnder(PROFESSIONAL_MESSAGES_PATH, pathname);
  if (!gardeId && !conversationId) return false;

  const [row] = await renewalQuery(userId);
  if (!row) return false;

  let bookingId = gardeId;
  if (conversationId) {
    const [found] = await db
      .select({ bookingId: bookings.id })
      .from(conversations)
      .innerJoin(bookings, eq(bookings.applicationId, conversations.applicationId))
      .where(eq(conversations.id, conversationId))
      .limit(1);
    bookingId = found?.bookingId ?? null;
  }
  if (!bookingId) return false;

  const booking = await professionalBooking(userId, bookingId);
  if (!booking) return false;
  return isInDeclarationsGrace(
    row.status,
    {
      status: booking.garde.status,
      nightDate: booking.request.nightDate,
      startTime: booking.request.startTime,
      extraHours: booking.request.extraHours,
    },
    new Date(),
  );
}
