import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AccountBlock } from "@/components/compte/account-block";
import { DocumentsForm } from "@/components/professionnelle/documents-form";
import { ProfileForm } from "@/components/professionnelle/profile-form";
import { ReopenDialog } from "@/components/professionnelle/reopen-dialog";
import { ResendForm } from "@/components/professionnelle/resend-form";
import { SpaceHeading } from "@/components/shell/space-shell";
import { fill, words } from "@/content/locale";
import { professionnelle } from "@/content/professionnelle";
import { requireAccess } from "@/lib/auth/guard";
import { SPACES } from "@/lib/auth/routing";
import { loadFile } from "@/lib/professionnelle/file";
import { PROFESSIONS, isStudent, firstIncompleteStep, isEditable } from "@/lib/professionnelle/rules";
import { declarationText } from "@/lib/professionnelle/wording";
import { studentsAdmitted } from "@/lib/settings";

import { ONBOARDING } from "../../inscription/step";
import { KeepWords } from "@/components/ui/keep-words";

const t = words(professionnelle);

export const metadata: Metadata = {
  title: t.meta.dossier,
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const date = new Intl.DateTimeFormat("fr-BE", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/Brussels",
});

/*
 * Her file once submitted: step 2's form, step 3's documents, and the
 * declarations she accepted, read only. While it waits she edits anything and
 * it keeps waiting. Once validated, trainings, rate, zone, bio and photo
 * apply at once; a new profession or new documents go through
 * the reopening dialog first. Asked for a complément, she reads the reason at
 * the top and sends the file back once completed. A draft belongs in the
 * onboarding. « Mon compte » at the bottom signs her out, pauses or deletes
 * her account (JAM-651).
 */
export default async function DossierPage() {
  const user = await requireAccess(`${SPACES.professionnel}/profil`);
  const file = await loadFile(user.id);
  const { profile } = file;

  if (profile.status === "brouillon") redirect(`${ONBOARDING}/${firstIncompleteStep(file.state)}`);
  if (!isEditable(profile.status)) redirect(SPACES.professionnel);

  const admitted = await studentsAdmitted();
  const professions = PROFESSIONS.filter(
    (p) => !isStudent(p) || admitted || isStudent(profile.profession),
  );
  const locked = profile.status === "valide";
  const photo = file.documents.find((d) => d.kind === "photo");
  const of = (kind: "diplome" | "attestation_inscription") =>
    file.documents.filter((d) => d.kind === kind).map((d) => ({ id: d.id, fileName: d.fileName }));
  // The ledger keeps every acceptance; the page shows the set of her last submission.
  const last = Math.max(0, ...file.declarations.map((d) => d.acceptedAt.getTime()));
  const latest = file.declarations.filter((d) => d.acceptedAt.getTime() === last);

  return (
    <>
      <SpaceHeading user={user} title={t.meta.dossier} />
      {profile.status === "complement_demande" ? <ResendForm reason={profile.reviewReason} /> : null}
      
      <h2 className="font-display text-h2 text-texte"><KeepWords text={t.dossier.titres.profil} /></h2>
      <ProfileForm
        mode="dossier"
        professions={professions}
        professionLocked={locked}
        photo={photo ? { id: photo.id, fileName: photo.fileName } : null}
        saved={{ ...file.state.draft }}
      />

      {profile.professionalStatus ? (
        <p className="max-w-2xl rounded-carte bg-blanc px-6 py-4 text-corps text-texte">
          <span className="font-semibold">{t.champs.statut}</span> : {t.statuts[profile.professionalStatus]}
        </p>
      ) : null}

      {profile.profession ? (
        <>
          <h2 className="font-display text-h2 text-texte"><KeepWords text={t.dossier.titres.justificatifs} /></h2>
          <DocumentsForm
            mode="dossier"
            locked={locked}
            profession={profile.profession}
            inamiNumber={profile.inamiNumber}
            files={{ diplome: of("diplome"), attestation_inscription: of("attestation_inscription") }}
          />
        </>
      ) : null}

      <h2 className="font-display text-h2 text-texte"><KeepWords text={t.declarations.acceptees} /></h2>
      {/* White cards on the pearl page (JAM-327). */}
      <ul className="flex max-w-2xl flex-col gap-3">
        {latest.map((d, i) => (
          <li key={i} className="flex flex-col gap-1 rounded-carte bg-blanc px-6 py-4 text-corps text-texte">
            <span>{declarationText(d.declaration, d.version)}</span>
            <span className="text-legende">{fill(t.declarations.accepteeLe, { date: date.format(d.acceptedAt) })}</span>
          </li>
        ))}
      </ul>

      <ReopenDialog />

      <AccountBlock side="professionnelle" lastName={user.lastName} />
    </>
  );
}
