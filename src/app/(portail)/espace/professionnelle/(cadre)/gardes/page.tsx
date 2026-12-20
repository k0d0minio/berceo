import type { Metadata } from "next";
import Link from "next/link";

import { RequestCard } from "@/components/demandes/request-card";
import { GardeStateMark } from "@/components/gardes/garde-state";
import { OursonIcon } from "@/components/berceo-icons";
import { FileStatus } from "@/components/professionnelle/file-status";
import { SpaceHeading } from "@/components/shell/space-shell";
import { CardField } from "@/components/ui/card-field";
import { EmptyState } from "@/components/ui/empty-state";
import { avis } from "@/content/avis";
import { words } from "@/content/locale";
import { reservations } from "@/content/reservations";
import { requireAccess } from "@/lib/auth/guard";
import { professionalRatingPath } from "@/lib/avis/paths";
import { ratingsGiven } from "@/lib/avis/ratings";
import { canRate } from "@/lib/avis/rules";
import { hasNightStarted } from "@/lib/demandes/rules";
import { gardeDisplayState } from "@/lib/gardes/rules";
import { professionalBookings, type ProfessionalBooking } from "@/lib/reservations/bookings";
import { PROFESSIONAL_BOOKINGS_PATH, professionalBookingPath } from "@/lib/reservations/paths";
import { pendingFile } from "@/lib/professionnelle/pending";
import { KeepWords } from "@/components/ui/keep-words";

const t = words(reservations);

export const metadata: Metadata = {
  title: t.meta.gardes,
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function List({
  title,
  items,
  rated,
  now,
}: {
  title: string;
  items: ProfessionalBooking[];
  rated: Set<string>;
  now: Date;
}) {
  if (items.length === 0) return null;
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-display text-h2 text-texte"><KeepWords text={title} /></h2>
      {/* The garde cards sit on the sage zone (slide 25, JAM-327). */}
      <CardField className="max-w-4xl">
        <ul className="grid gap-6 md:grid-cols-2">
          {items.map((booking) => (
            <li key={booking.id}>
              <RequestCard
                request={booking.request}
                headingLevel={3}
                rate={booking.nightRateEur}
                extraHourRate={booking.extraHourRateEur}
                footer={
                  <>
                    <GardeStateMark
                      state={gardeDisplayState({ ...booking.request, ...booking.garde }, now)}
                    />
                    <Link
                      href={professionalBookingPath(booking.id)}
                      className="w-fit rounded-md text-corps font-semibold text-texte underline underline-offset-4"
                    >
                      {t.gardes.voir}
                    </Link>
                    {canRate({ ...booking.request, status: booking.garde.status }, rated.has(booking.id), now) ? (
                      <Link
                        href={professionalRatingPath(booking.id)}
                        className="w-fit rounded-md text-corps font-semibold text-texte underline underline-offset-4"
                      >
                        {words(avis).lien}
                      </Link>
                    ) : null}
                  </>
                }
              />
            </li>
          ))}
        </ul>
      </CardField>
    </section>
  );
}

/*
 * « Mes gardes »: her bookings, coming nights first by date, then past ones,
 * latest first, each with its state (D-109). The card is the night, the commune and the children; the
 * family's name, address and phone wait on each garde's own page (D-15, D-72).
 * « Laisser un avis » shows on a terminée garde she has not rated, for 14 days
 * (avis-etoiles, D-117).
 */
export default async function GardesPage() {
  const user = await requireAccess(PROFESSIONAL_BOOKINGS_PATH);
  const pending = await pendingFile(user.id);
  if (pending) {
    return (
      <>
        <SpaceHeading user={user} title={t.gardes.titre} />
        <FileStatus file={pending} />
      </>
    );
  }
  const now = new Date();
  const all = await professionalBookings(user.id);
  const started = (b: ProfessionalBooking) => hasNightStarted(b.request.nightDate, b.request.startTime, now);
  const coming = all.filter((b) => !started(b));
  const past = all.filter(started).reverse();
  const rated = new Set((await ratingsGiven("professionnelle", past.map((b) => b.id))).keys());

  return (
    <>
      <SpaceHeading user={user} title={t.gardes.titre} />
      <p className="max-w-2xl text-intro text-texte">{t.gardes.intro}</p>
      {all.length === 0 ? <EmptyState icon={OursonIcon} text={t.gardes.vide} /> : null}
      <List title={t.gardes.aVenir} items={coming} rated={rated} now={now} />
      <List title={t.gardes.passees} items={past} rated={rated} now={now} />
    </>
  );
}
