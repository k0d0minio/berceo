import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminShell } from "@/components/admin/admin-shell";
import { DecisionPanel } from "@/components/admin/decision-panel";
import { DetailRow } from "@/components/admin/detail-row";
import { DocumentsList } from "@/components/admin/documents-list";
import { DocumentView } from "@/components/admin/document-view";
import { JournalTable } from "@/components/admin/journal-table";
import { ProfileStatusBadge } from "@/components/admin/profile-status-badge";
import { DocumentIcon } from "@/components/berceo-icons";
import { FeeState } from "@/components/frais-inscription/fee-state";
import { EmptyState } from "@/components/ui/empty-state";
import { admin } from "@/content/admin";
import { fill, words } from "@/content/locale";
import { professionnelle } from "@/content/professionnelle";
import { db, users } from "@/db";
import { fullName, journalFor } from "@/lib/admin/journal";
import { ADMIN_FILES_PATH } from "@/lib/admin/paths";
import { isHeldStudent, isReviewable } from "@/lib/admin/rules";
import { requireAccess } from "@/lib/auth/guard";
import { adminFeeOf } from "@/lib/frais-inscription/fees";
import { SPACES } from "@/lib/auth/routing";
import { communeName } from "@/lib/communes";
import { loadFileById } from "@/lib/professionnelle/file";
import { REQUIREMENTS, isStudent, zoneChoice } from "@/lib/professionnelle/rules";
import { declarationText } from "@/lib/professionnelle/wording";
import { studentsAdmitted } from "@/lib/settings";
import { KeepWords } from "@/components/ui/keep-words";
import { rateAmount } from "@/lib/reservations/format";

const a = words(admin);
const p = words(professionnelle);

/** The tab's title carries her name: « Dossier de Prénom Nom », for an admin only (the same gate as the page). */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  await requireAccess(`${SPACES.admin}/dossiers/${id}`);
  const robots = { index: false, follow: false };
  if (!UUID.test(id)) return { title: a.file.titre, robots };
  const file = await loadFileById(id);
  const [owner] = file
    ? await db
        .select({ firstName: users.firstName, lastName: users.lastName })
        .from(users)
        .where(eq(users.id, file.profile.userId))
        .limit(1)
    : [];
  return { title: owner ? fill(a.dossier.titre, { nom: fullName(owner) }) : a.file.titre, robots };
}

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const dateTime = new Intl.DateTimeFormat("fr-BE", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/Brussels",
});

/*
 * One professional's file, for the founders' review (the guide, "L'outil de
 * vérification"): who she is, her whole profile, every document read on the
 * page, the declarations she accepted, what was already done on the file, and
 * the three decisions while it waits. A 404 to anyone but an admin (D-33),
 * and for an id that names no file.
 */
export default async function DossierPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireAccess(`${SPACES.admin}/dossiers/${id}`);
  if (!UUID.test(id)) notFound();

  const file = await loadFileById(id);
  if (!file) notFound();
  const { profile } = file;

  const [[owner], history, admitted, fee] = await Promise.all([
    db.select().from(users).where(eq(users.id, profile.userId)).limit(1),
    journalFor(profile.userId),
    studentsAdmitted(),
    adminFeeOf(profile.userId),
  ]);
  if (!owner) notFound();

  const name = fullName(owner);
  const photo = file.documents.find((d) => d.kind === "photo");
  const qualifications = file.documents.filter((d) => d.kind !== "photo");
  const none = <span>{a.dossier.aucune}</span>;
  const unset = a.dossier.nonRenseigne;
  const awaitsDecision = isReviewable(profile.status);
  const decision = (
    <DecisionPanel
      profileId={profile.id}
      name={name}
      status={profile.status}
      reviewedAt={profile.reviewedAt?.toISOString() ?? null}
      held={isHeldStudent(profile, admitted)}
      student={isStudent(profile.profession)}
      inami={profile.profession ? Boolean(REQUIREMENTS[profile.profession].inami) : false}
    />
  );

  return (
    <AdminShell user={user} title={fill(a.dossier.titre, { nom: name })} current="dossiers">
      <Link
        href={ADMIN_FILES_PATH}
        className="self-start text-corps font-semibold text-texte underline underline-offset-4"
      >
        {a.dossier.retour}
      </Link>

      {/* The decisions at the top too, so a founder need not scroll the whole file (JAM-648); none when the file awaits none. */}
      {awaitsDecision ? (
        <>
          <h2 className="font-display text-h2 text-texte"><KeepWords text={a.dossier.sections.decision} /></h2>
          {decision}
        </>
      ) : null}

      <h2 className="font-display text-h2 text-texte"><KeepWords text={a.dossier.sections.identite} /></h2>
      <dl className="flex flex-col gap-3 rounded-carte bg-blanc p-6 md:p-8 text-corps text-texte">
        <DetailRow label={a.dossier.champs.email}>{owner.email}</DetailRow>
        <DetailRow label={a.dossier.champs.telephone}>{owner.phone ?? unset}</DetailRow>
        <DetailRow label={a.dossier.champs.compteCree}>{dateTime.format(owner.createdAt)}</DetailRow>
        <DetailRow label={a.dossier.champs.dossierEnvoye}>
          {profile.submittedAt ? dateTime.format(profile.submittedAt) : unset}
        </DetailRow>
        <DetailRow label={a.dossier.champs.statut}>
          <ProfileStatusBadge status={profile.status} />
        </DetailRow>
        {profile.reviewReason ? <DetailRow label={a.dossier.champs.motif}>{profile.reviewReason}</DetailRow> : null}
        <DetailRow label={a.fraisInscription.champ}>
          <FeeState state={fee} />
        </DetailRow>
      </dl>

      <h2 className="font-display text-h2 text-texte"><KeepWords text={a.dossier.sections.profil} /></h2>
      <dl className="flex flex-col gap-3 rounded-carte bg-blanc p-6 md:p-8 text-corps text-texte">
        <DetailRow label={a.dossier.champs.profession}>
          {profile.profession ? p.professions[profile.profession] : unset}
        </DetailRow>
        <DetailRow label={p.champs.statut}>
          {profile.professionalStatus ? p.statuts[profile.professionalStatus] : unset}
        </DetailRow>
        <DetailRow label={a.dossier.champs.formations}>
          <span className="break-words whitespace-pre-line">{profile.formationsComplementaires ?? none}</span>
        </DetailRow>
        <DetailRow label={a.dossier.champs.zone}>
          {file.communes.length > 0 ? file.communes.map((ins) => communeName(ins) ?? ins).join(", ") : none}
        </DetailRow>
        <DetailRow label={a.dossier.champs.rayon}>
          {p.rayons[zoneChoice({ radiusKm: profile.zoneRadiusKm, wholeBelgium: profile.zoneWholeBelgium })]}
        </DetailRow>
        <DetailRow label={a.dossier.champs.tarif}>
          {profile.nightRateEur !== null ? fill(a.dossier.tarif, { montant: rateAmount(profile.nightRateEur) }) : unset}
        </DetailRow>
        <DetailRow label={a.dossier.champs.tarifHeure}>
          {profile.extraHourRateEur !== null
            ? fill(a.dossier.tarifHeure, { montant: rateAmount(profile.extraHourRateEur) })
            : unset}
        </DetailRow>
        <DetailRow label={a.dossier.champs.bio}>
          <span className="whitespace-pre-line">{profile.bio ?? unset}</span>
        </DetailRow>
        {profile.profession && REQUIREMENTS[profile.profession].inami ? (
          <DetailRow label={a.dossier.champs.inami}>{profile.inamiNumber ?? a.dossier.inamiNonRenseigne}</DetailRow>
        ) : null}
      </dl>
      {photo ? (
        <div className="max-w-sm">
          <DocumentView
            id={photo.id}
            fileName={photo.fileName}
            contentType={photo.contentType}
            label={a.file.documents.photo}
          />
        </div>
      ) : null}

      {/* One functional icon of Surya's set on the files' heading (JAM-327). */}
      <h2 className="flex items-center gap-3 font-display text-h2 text-texte">
        <DocumentIcon aria-hidden className="size-6 shrink-0 text-icone" />
        <span><KeepWords text={a.dossier.sections.justificatifs} /></span>
      </h2>
      <DocumentsList qualifications={qualifications} />

      <h2 className="font-display text-h2 text-texte"><KeepWords text={a.dossier.sections.declarations} /></h2>
      {file.declarations.length === 0 ? (
        <p className="text-corps text-texte">{a.dossier.aucune}</p>
      ) : (
        // Each declaration is a white card on the pearl page (JAM-327).
        <ul className="flex flex-col gap-3">
          {file.declarations.map((d, i) => (
            <li key={i} className="flex flex-col gap-1 rounded-carte bg-blanc px-6 py-4 text-corps text-texte">
              <span>{declarationText(d.declaration, d.version)}</span>
              <span className="text-legende">
                {fill(a.dossier.accepteeLe, { date: dateTime.format(d.acceptedAt), version: d.version })}
              </span>
            </li>
          ))}
        </ul>
      )}

      <h2 className="font-display text-h2 text-texte"><KeepWords text={a.dossier.sections.historique} /></h2>
      {history.length === 0 ? (
        <EmptyState icon={DocumentIcon} text={a.dossier.aucunHistorique} />
      ) : (
        <JournalTable entries={history} />
      )}

      {awaitsDecision ? (
        <>
          <h2 className="font-display text-h2 text-texte"><KeepWords text={a.dossier.sections.decision} /></h2>
          {decision}
        </>
      ) : null}
    </AdminShell>
  );
}
