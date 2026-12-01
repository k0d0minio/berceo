import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { OwnNote } from "@/components/avis/stars";
import { FormMessage } from "@/components/auth/field";
import { FeeBlock } from "@/components/frais-inscription/fee-block";
import { SpaceShell } from "@/components/shell/space-shell";
import { Button } from "@/components/ui/button";
import { comptes } from "@/content/comptes";
import { demandes } from "@/content/demandes";
import { fill, words } from "@/content/locale";
import { professionnelle } from "@/content/professionnelle";
import { reservations } from "@/content/reservations";
import { isHeldStudent } from "@/lib/admin/rules";
import { requireAccess } from "@/lib/auth/guard";
import { SPACES, withQuery } from "@/lib/auth/routing";
import { noteOfUser } from "@/lib/avis/ratings";
import { PROFESSIONAL_REQUESTS_PATH } from "@/lib/demandes/paths";
import { AVAILABILITY_PATH } from "@/lib/disponibilites/paths";
import { feeOwedNow } from "@/lib/frais-inscription/fees";
import { FEE_RETURN_PATH } from "@/lib/frais-inscription/paths";
import { isSessionId } from "@/lib/paiements/rules";
import { PROFESSIONAL_BOOKINGS_PATH } from "@/lib/reservations/paths";
import { loadFile } from "@/lib/professionnelle/file";
import { firstIncompleteStep } from "@/lib/professionnelle/rules";
import { studentsAdmitted } from "@/lib/settings";

import { startFeeAction } from "./frais-inscription/actions";
import { ONBOARDING } from "./inscription/step";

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

  return (
    <SpaceShell user={user}>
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
                className="font-semibold text-sauge underline underline-offset-4"
              >
                {p.frais.actualiser}
              </a>
            </>
          ) : null}
        </FormMessage>
      ) : null}
      <p className="max-w-2xl text-intro text-taupe">{line}</p>
      {showReason ? (
        <p className="max-w-2xl text-corps text-taupe">{fill(p.messages.motif, { motif: showReason })}</p>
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
    </SpaceShell>
  );
}
