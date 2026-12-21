import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SpaceHeading } from "@/components/shell/space-shell";
import { BerceoCancelButton } from "@/components/admin/berceo-cancel-button";
import { DetailRow } from "@/components/admin/detail-row";
import { JournalTable } from "@/components/admin/journal-table";
import { DocumentIcon } from "@/components/berceo-icons";
import { EmptyState } from "@/components/ui/empty-state";
import { KeepWords } from "@/components/ui/keep-words";
import { admin } from "@/content/admin";
import { demandes } from "@/content/demandes";
import { gardes } from "@/content/gardes";
import { fill, words } from "@/content/locale";
import { journalForBooking } from "@/lib/admin/journal";
import { readBooking } from "@/lib/admin/lists";
import { ADMIN_BOOKINGS_PATH, adminUserPath } from "@/lib/admin/paths";
import { UUID } from "@/lib/admin/rules";
import { requireAccess } from "@/lib/auth/guard";
import { formatDate, formatTime, extraHoursLabel } from "@/lib/demandes/format";
import { adminFamilyProfile } from "@/lib/famille/profile";
import { agreedStartLine } from "@/lib/reservations/format";
import { rateAmount } from "@/lib/reservations/format";

const a = words(admin);
const t = a.reservations.page;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  await requireAccess(`${ADMIN_BOOKINGS_PATH}/${id}`);
  const robots = { index: false, follow: false };
  if (!UUID.test(id)) return { title: a.reservations.titre, robots };
  const booking = await readBooking(id, new Date());
  return { title: booking ? fill(t.titre, { date: formatDate(booking.nightDate) }) : a.reservations.titre, robots };
}

export const dynamic = "force-dynamic";

/*
 * One booking (JAM-888): the request, the family and the professional (each
 * opening her account), the family's address, the garde's state by the clock
 * and the journal lines of the garde, with « Annuler la garde » on a garde to
 * come or under way. A 404 to anyone but an admin (D-33), and for an id that
 * names no booking.
 */
export default async function ReservationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireAccess(`${ADMIN_BOOKINGS_PATH}/${id}`);
  if (!UUID.test(id)) notFound();

  const booking = await readBooking(id, new Date());
  if (!booking) notFound();

  const [profile, history] = await Promise.all([
    adminFamilyProfile(booking.family.id),
    journalForBooking([booking.family.id, booking.professional.id], booking.nightDate),
  ]);

  const date = formatDate(booking.nightDate);
  const record = agreedStartLine(booking);
  const address =
    profile && (profile.street || profile.houseNumber) ? (
      <>
        {[profile.street, profile.houseNumber].filter(Boolean).join(" ")}
        {profile.box ? `, ${fill(t.boite, { boite: profile.box })}` : ""}
        {`, ${profile.postcode} ${profile.locality}`}
      </>
    ) : (
      `${booking.postcode} ${booking.locality}`
    );

  const person = (who: typeof booking.family) => (
    <>
      <Link href={adminUserPath(who.id)} className="text-texte underline underline-offset-4">
        {who.name}
      </Link>
      {who.suspended ? <span className="block text-legende font-semibold">{a.reservations.suspendu}</span> : null}
    </>
  );
  const card = "flex flex-col gap-3 rounded-carte bg-blanc p-6 md:p-8 text-corps text-texte";
  const heading = (text: string) => (
    <h2 className="font-display text-h2 text-texte">
      <KeepWords text={text} />
    </h2>
  );

  return (
    <>
      <SpaceHeading user={user} title={fill(t.titre, { date })} />
      <Link
        href={ADMIN_BOOKINGS_PATH}
        className="self-start text-corps font-semibold text-texte underline underline-offset-4"
      >
        {t.retour}
      </Link>

      {heading(t.sections.garde)}
      <dl className={card}>
        <DetailRow label={t.champs.etat}>{words(gardes).etats[booking.state]}</DetailRow>
        <DetailRow label={t.champs.adresse}>{address}</DetailRow>
      </dl>
      {booking.state === "a_venir" || booking.state === "en_cours" ? (
        <div>
          <BerceoCancelButton
            bookingId={booking.id}
            date={date}
            family={booking.family.name}
            professional={booking.professional.name}
          />
        </div>
      ) : null}

      {heading(t.sections.demande)}
      <dl className={card}>
        <DetailRow label={t.champs.nuit}>
          {fill(a.demandes.nuit, { date, heure: formatTime(booking.startTime) })}
          {record ? <span className="block text-legende">{record}</span> : null}
        </DetailRow>
        <DetailRow label={t.champs.heuresSupplementaires}>{extraHoursLabel(booking.extraHours)}</DetailRow>
        <DetailRow label={t.champs.tarifNuit}>{fill(a.paiements.montant, { montant: rateAmount(booking.nightRateEur) })}</DetailRow>
        {booking.extraHourRateEur !== null ? (
          <DetailRow label={t.champs.tarifHeure}>
            {fill(a.paiements.montant, { montant: rateAmount(booking.extraHourRateEur) })}
          </DetailRow>
        ) : null}
        <DetailRow label={t.champs.statutDemande}>{words(demandes).statuts[booking.requestStatus]}</DetailRow>
      </dl>

      {heading(t.sections.famille)}
      <div className={card}>{person(booking.family)}</div>

      {heading(t.sections.professionnelle)}
      <div className={card}>{person(booking.professional)}</div>

      {heading(t.sections.journal)}
      {history.length === 0 ? (
        <EmptyState icon={DocumentIcon} text={t.aucunJournal} />
      ) : (
        <JournalTable entries={history} />
      )}
    </>
  );
}
