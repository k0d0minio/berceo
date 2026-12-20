import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { OwnNote } from "@/components/avis/stars";
import { FormMessage } from "@/components/auth/field";
import { FeeBlock } from "@/components/frais-inscription/fee-block";
import { SpaceHeading } from "@/components/shell/space-shell";
import { Button } from "@/components/ui/button";
import { avis } from "@/content/avis";
import { comptes } from "@/content/comptes";
import { demandes } from "@/content/demandes";
import { fill, words } from "@/content/locale";
import { professionnelle } from "@/content/professionnelle";
import { reservations } from "@/content/reservations";
import { isHeldStudent } from "@/lib/admin/rules";
import { requireAccess } from "@/lib/auth/guard";
import { SPACES, withQuery } from "@/lib/auth/routing";
import { professionalRatingPath } from "@/lib/avis/paths";
import { noteOfUser, ratingsGiven } from "@/lib/avis/ratings";
import { canRate } from "@/lib/avis/rules";
import { formatDate } from "@/lib/demandes/format";
import { hasNightStarted } from "@/lib/demandes/rules";
import { communeName } from "@/lib/communes";
import { PROFESSIONAL_REQUESTS_PATH } from "@/lib/demandes/paths";
import { AVAILABILITY_PATH } from "@/lib/disponibilites/paths";
import { feeOwedNow } from "@/lib/frais-inscription/fees";
import { FEE_RETURN_PATH } from "@/lib/frais-inscription/paths";
import { isSessionId } from "@/lib/paiements/rules";
import { professionalBooking, professionalBookings } from "@/lib/reservations/bookings";
import { PROFESSIONAL_BOOKINGS_PATH, professionalBookingPath } from "@/lib/reservations/paths";
import { loadFile } from "@/lib/professionnelle/file";
import { firstIncompleteStep } from "@/lib/professionnelle/rules";
import { studentsAdmitted } from "@/lib/settings";

import { startFeeAction } from "../frais-inscription/actions";
import { ONBOARDING } from "../inscription/step";

const t = words(comptes);
const p = words(professionnelle);
const d = words(demandes);
const r = words(reservations);

export const metadata: Metadata = {
  title: t.meta.espace,
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/*
 * The professional's space. While her file is a draft, the only thing she can
 * do is the onboarding (D-21): this page sends her to the first incomplete
 * step. Once submitted it says where her file stands, the guide's message
 * first when she has just sent it, and links to her file. The founders'
 * decision shows here too (verification-back-office): the guide's line once
 * validated, the reason of a complément or a refusal, and why a student file
 * waits while students are not admitted. Once validated, it also links to the
 * requests in her communes (demande-de-garde), to « Mes disponibilités »
 * (disponibilites-indicatives) and to her gardes (candidature-et-reservation),
 * and shows her own note and gardes count (avis-etoiles, D-121).
 * A validated professional who owes the registration fee (JAM-630) sees the
 * fee block in place of those links, and the notice of her payment's return.
 */
const FEE_NOTICES = ["payee", "enCours", "abandonne", "erreur"] as const;
type FeeNotice = (typeof FEE_NOTICES)[number];

function feeNotice(value: string | undefined): FeeNotice | null {
  return FEE_NOTICES.find((notice) => notice === value) ?? null;
}

export default async function EspaceProfessionnellePage({
  searchParams,
}: {
  searchParams: Promise<{ envoye?: string; renvoye?: string; frais?: string; session_id?: string }>;
}) {
  const params = await searchParams;
  const user = await requireAccess(withQuery(SPACES.professionnel, params));
  const file = await loadFile(user.id);
  const { status, reviewReason } = file.profile;

  if (status === "brouillon") redirect(`${ONBOARDING}/${firstIncompleteStep(file.state)}`);

  const justSent = params.envoye === "1";
  const justResent = params.renvoye === "1";
  const held = isHeldStudent(file.profile, await studentsAdmitted());
  const owesFee = status === "valide" && (await feeOwedNow(user.id));
  const notice = feeNotice(params.frais);
  const line =
    status === "valide"
      ? owesFee
        ? p.frais.valideAPayer
        : p.messages.valide
      : status === "refuse"
        ? p.messages.refuse
        : status === "complement_demande"
          ? p.messages.complement
          : held
            ? p.messages.etudiantes
            : t.espaces.professionnelle.enAttente;
  const showReason = (status === "refuse" || status === "complement_demande") && reviewReason;
  const note = status === "valide" ? await noteOfUser(user.id) : null;
  const now = new Date();
  const all = status === "valide" ? await professionalBookings(user.id) : [];
  // The earliest confirmed garde still to come (bookings are read by night).
  const next =
    all.find((b) => b.garde.status === "confirmee" && !hasNightStarted(b.request.nightDate, b.request.startTime, now)) ??
    null;
  // One block per garde she may still rate (14 days, D-117), as « Mes gardes » decides.
  const given = await ratingsGiven("professionnelle", all.map((b) => b.id));
  const toRate = all.filter((b) => canRate({ ...b.request, status: b.garde.status }, given.has(b.id), now));
  const families = await Promise.all(toRate.map((b) => professionalBooking(user.id, b.id)));

  return (
    <>
      <SpaceHeading user={user} />
      {justSent && status === "en_attente" ? <FormMessage>{p.messages.envoye}</FormMessage> : null}
      {justResent && status === "en_attente" ? <FormMessage>{p.renvoi.envoye}</FormMessage> : null}
      {notice ? (
        <FormMessage>
          {p.frais.retours[notice]}
          {notice === "enCours" && isSessionId(params.session_id) ? (
            <>
              {" "}
              <a
                href={`${FEE_RETURN_PATH}?session_id=${encodeURIComponent(params.session_id)}`}
                className="font-semibold text-texte underline underline-offset-4"
              >
                {p.frais.actualiser}
              </a>
            </>
          ) : null}
        </FormMessage>
      ) : null}
      {next ? (
        <section className="flex max-w-2xl flex-col items-start gap-3 rounded-carte bg-blanc px-6 py-6 md:px-8">
          <p className="text-corps text-texte">
            {fill(p.messages.prochaineGarde, {
              date: formatDate(next.request.nightDate),
              commune: communeName(next.request.communeIns) ?? next.request.locality,
            })}
          </p>
          <Link
            href={professionalBookingPath(next.id)}
            className="w-fit rounded-md text-corps font-semibold text-texte underline underline-offset-4"
          >
            {p.messages.voirGarde}
          </Link>
        </section>
      ) : null}
      {toRate.map((booking, i) => (
        <section
          key={booking.id}
          className="flex max-w-2xl flex-col items-start gap-3 rounded-carte bg-blanc px-6 py-6 md:px-8"
        >
          <p className="text-corps text-texte">
            {fill(words(avis).demande, {
              date: formatDate(booking.request.nightDate),
              prenom: families[i]?.family.firstName ?? "",
            })}
          </p>
          <Link
            href={professionalRatingPath(booking.id)}
            className="w-fit rounded-md text-corps font-semibold text-texte underline underline-offset-4"
          >
            {words(avis).lien}
          </Link>
        </section>
      ))}
      {justSent && status === "en_attente" && !held ? null : (
        <p className="max-w-2xl text-intro text-texte">{line}</p>
      )}
      {showReason ? (
        <p className="max-w-2xl text-corps text-texte">{fill(p.messages.motif, { motif: showReason })}</p>
      ) : null}
      {owesFee ? <FeeBlock words={p.frais} action={startFeeAction} /> : null}
      <div className="flex flex-wrap gap-3">
        {status === "valide" && !owesFee ? (
          <>
            <Button asChild>
              <Link href={PROFESSIONAL_REQUESTS_PATH}>{d.professionnelle.lien}</Link>
            </Button>
            <Button asChild variant="raye">
              <Link href={PROFESSIONAL_BOOKINGS_PATH}>{r.professionnelle.lienGardes}</Link>
            </Button>
            <Button asChild variant="raye">
              <Link href={AVAILABILITY_PATH}>{t.espaces.navDisponibilites}</Link>
            </Button>
          </>
        ) : null}
        {status !== "refuse" ? (
          <Button asChild variant={status === "valide" ? "raye" : "blanc"}>
            <Link href={`${SPACES.professionnel}/profil`}>{p.messages.modifierDossier}</Link>
          </Button>
        ) : null}
      </div>
      {note ? <OwnNote note={note} /> : null}
    </>
  );
}
