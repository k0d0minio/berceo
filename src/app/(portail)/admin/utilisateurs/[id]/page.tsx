import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { AccountActions } from "@/components/admin/account-actions";
import { SpaceHeading } from "@/components/shell/space-shell";
import { BerceoCancelButton } from "@/components/admin/berceo-cancel-button";
import { DetailRow } from "@/components/admin/detail-row";
import { DocumentsList } from "@/components/admin/documents-list";
import { DocumentView } from "@/components/admin/document-view";
import { JournalTable } from "@/components/admin/journal-table";
import { ProfileStatusBadge } from "@/components/admin/profile-status-badge";
import { listHref } from "@/components/admin/list-controls";
import { CalendrierIcon, DocumentIcon, type IconComponent } from "@/components/berceo-icons";
import { FeeState } from "@/components/frais-inscription/fee-state";
import { EmptyState } from "@/components/ui/empty-state";
import { admin } from "@/content/admin";
import { fill, words } from "@/content/locale";
import { professionnelle } from "@/content/professionnelle";
import { db, users } from "@/db";
import { planWords } from "@/lib/abonnements/format";
import { familySubscriptionLine } from "@/lib/abonnements/subscriptions";
import { accountView } from "@/lib/admin/accounts";
import { upcomingGardeLine } from "@/lib/admin/format";
import { fullName } from "@/lib/admin/journal";
import { ADMIN_BOOKINGS_PATH, ADMIN_REQUESTS_PATH, adminBookingPath, adminFilePath, adminUserPath } from "@/lib/admin/paths";
import { canRequestReverification, deleteRefusal, UUID } from "@/lib/admin/rules";
import { requireAccess } from "@/lib/auth/guard";
import { adminFamilyProfile } from "@/lib/famille/profile";
import { adminFeeOf } from "@/lib/frais-inscription/fees";
import { formatDate } from "@/lib/demandes/format";
import { loadFileById } from "@/lib/professionnelle/file";
import { REQUIREMENTS, zoneChoice } from "@/lib/professionnelle/rules";
import { KeepWords } from "@/components/ui/keep-words";
import { rateAmount } from "@/lib/reservations/format";

const a = words(admin);
const p = words(professionnelle);

/** The tab's title is the person's name, for an admin only (the same gate as the page). */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  await requireAccess(adminUserPath(id));
  const robots = { index: false, follow: false };
  if (!UUID.test(id)) return { title: a.utilisateurs.titre, robots };
  const [person] = await db
    .select({ firstName: users.firstName, lastName: users.lastName })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  return { title: person ? fill(a.compte.titre, { nom: fullName(person) }) : a.utilisateurs.titre, robots };
}

export const dynamic = "force-dynamic";

const date = new Intl.DateTimeFormat("fr-BE", { dateStyle: "long", timeZone: "Europe/Brussels" });
const link = "text-corps font-semibold text-texte underline underline-offset-4";
/* A white card of 32 px on the pearl page (JAM-327). */
const card = "rounded-carte bg-blanc p-6 md:p-8";

/* A section of the account page. `icon` is one functional icon of Surya's set, where it fits (JAM-327). */
function Section({ title, icon: Icon, children }: { title: string; icon?: IconComponent; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="flex items-center gap-3 font-display text-h2 text-texte">
        {Icon ? <Icon aria-hidden className="size-6 shrink-0 text-icone" /> : null}
        <span><KeepWords text={title} /></span>
      </h2>
      {children}
    </section>
  );
}

/*
 * « Voir le profil » (the guide, « Le backoffice »; back-office-admin): who the
 * account is and since when, a family's commune and address,
 * a family's subscription line (abonnements-back-office), a professional's
 * file, communes, rate and note, what she did on Berceo with
 * links to the lists filtered on her, her gardes still standing (each with
 * the record line of an adapted schedule, JAM-350) with
 * « Annuler la garde » for Berceo on each (annulations-back-office), the actions,
 * and every journal entry about her. Since JAM-649 it also shows a family's
 * address and context line, and a professional's whole profile, photo and
 * documents, read only: the decisions stay on her verification file. An admin account shows no action. A 404
 * to anyone but an admin (D-33), and for an id that names no account.
 */
export default async function AccountPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireAccess(adminUserPath(id));
  if (!UUID.test(id)) notFound();
  const view = await accountView(id);
  if (!view) notFound();
  const subscription = view.user.role === "parent" ? await familySubscriptionLine(id, new Date()) : null;
  const fee = view.professional ? await adminFeeOf(id) : null;
  // All of the user's information on one page (JAM-649): a family's address and
  // context line (Q1), a professional's whole profile, photo and documents (Q2).
  // A deleted account shows none of it.
  const live = view.user.deletedAt === null;
  const family = live && view.user.role === "parent" ? await adminFamilyProfile(id) : null;
  const file = live && view.professional ? await loadFileById(view.professional.profileId) : null;
  const photo = file?.documents.find((d) => d.kind === "photo") ?? null;
  const qualifications = file?.documents.filter((d) => d.kind !== "photo") ?? [];

  const t = a.compte;
  const u = a.utilisateurs;
  const account = view.user;
  const name = fullName(account);
  const state = account.deletedAt
    ? fill(t.supprimeLe, { date: date.format(account.deletedAt) })
    : account.suspendedAt
      ? fill(t.suspenduLe, { date: date.format(account.suspendedAt) })
      : u.etats.actif;
  const upcoming = view.upcoming.map(upcomingGardeLine);
  const blocked = deleteRefusal(account, view.upcoming.length);

  return (
    <>
      <SpaceHeading user={user} title={name} />
      <Section title={t.sections.identite}>
        <dl className={`${card} flex flex-col gap-3 text-corps text-texte`}>
          <DetailRow label={t.champs.role}>{u.roles[account.role]}</DetailRow>
          <DetailRow label={t.champs.email}>{account.deletedAt ? t.nonRenseigne : account.email}</DetailRow>
          <DetailRow label={t.champs.telephone}>{account.phone ?? t.nonRenseigne}</DetailRow>
          <DetailRow label={t.champs.inscription}>{date.format(account.createdAt)}</DetailRow>
          <DetailRow label={t.champs.etat}>{state}</DetailRow>
          {account.role === "parent" ? (
            <DetailRow label={t.champs.commune}>{view.commune ?? t.nonRenseigne}</DetailRow>
          ) : null}
          {family ? (
            <>
              <DetailRow label={t.champs.adresse}>
                {family.street || family.houseNumber ? (
                  <>
                    {[family.street, family.houseNumber].filter(Boolean).join(" ")}
                    {family.box ? `, ${fill(t.boite, { boite: family.box })}` : ""}
                    {`, ${family.postcode} ${family.locality}`}
                  </>
                ) : (
                  t.nonRenseigne
                )}
              </DetailRow>
              <DetailRow label={t.champs.contexte}>
                <span className="whitespace-pre-line">{family.context ?? t.nonRenseigne}</span>
              </DetailRow>
            </>
          ) : null}
          {account.role === "parent" ? (
            <>
              <DetailRow label={t.champs.abonnement}>
                {subscription ? planWords(subscription.plan).name : t.sansAbonnement}
              </DetailRow>
              {subscription ? (
                <DetailRow label={t.champs.etatAbonnement}>{a.abonnements.etats[subscription.state]}</DetailRow>
              ) : null}
            </>
          ) : null}
          {view.professional ? (
            <>
              <DetailRow label={t.champs.dossier}>
                <Link href={adminFilePath(view.professional.profileId)} className={link}>
                  <ProfileStatusBadge status={view.professional.status} />
                </Link>
              </DetailRow>
              <DetailRow label={a.fraisInscription.champ}>{fee ? <FeeState state={fee} /> : null}</DetailRow>
              <DetailRow label={t.champs.profession}>
                {view.professional.profession ? p.professions[view.professional.profession] : t.nonRenseigne}
              </DetailRow>
              <DetailRow label={t.champs.communes}>
                {view.professional.communes.length > 0 ? view.professional.communes.join(", ") : t.aucune}
              </DetailRow>
              <DetailRow label={t.champs.rayon}>
                {p.rayons[
                  zoneChoice({
                    radiusKm: view.professional.zoneRadiusKm,
                    wholeBelgium: view.professional.zoneWholeBelgium,
                  })
                ]}
              </DetailRow>
              <DetailRow label={t.champs.tarif}>
                {view.professional.nightRateEur === null
                  ? t.nonRenseigne
                  : fill(a.dossier.tarif, { montant: rateAmount(view.professional.nightRateEur) })}
              </DetailRow>
              <DetailRow label={t.champs.note}>
                {view.professional.note.note === null
                  ? t.sansNote
                  : fill(t.note, {
                      note: view.professional.note.note.toLocaleString("fr-BE", { maximumFractionDigits: 1 }),
                      n: String(view.professional.note.gardes),
                    })}
              </DetailRow>
            </>
          ) : null}
        </dl>
      </Section>

      {file ? (
        <>
          <Section title={a.dossier.sections.profil}>
            <dl className={`${card} flex flex-col gap-3 text-corps text-texte`}>
              <DetailRow label={a.dossier.champs.formations}>
                <span className="whitespace-pre-line">{file.profile.formationsComplementaires ?? t.nonRenseigne}</span>
              </DetailRow>
              <DetailRow label={a.dossier.champs.tarifHeure}>
                {file.profile.extraHourRateEur === null
                  ? t.nonRenseigne
                  : fill(a.dossier.tarifHeure, { montant: rateAmount(file.profile.extraHourRateEur) })}
              </DetailRow>
              <DetailRow label={a.dossier.champs.bio}>
                <span className="whitespace-pre-line">{file.profile.bio ?? t.nonRenseigne}</span>
              </DetailRow>
              {file.profile.profession && REQUIREMENTS[file.profile.profession].inami ? (
                <DetailRow label={a.dossier.champs.inami}>{file.profile.inamiNumber ?? a.dossier.inamiNonRenseigne}</DetailRow>
              ) : null}
              {photo ? null : <DetailRow label={a.dossier.champs.photo}>{t.nonRenseigne}</DetailRow>}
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
          </Section>

          <Section title={a.dossier.sections.justificatifs} icon={DocumentIcon}>
            <DocumentsList qualifications={qualifications} />
            {/* The decisions stay on the verification file (JAM-649, out of scope). */}
            <Link href={adminFilePath(file.profile.id)} className={`${link} self-start`}>
              {t.liens.dossier}
            </Link>
          </Section>
        </>
      ) : null}

      <Section title={t.sections.activite}>
        <ul className={`${card} flex flex-col gap-2 text-corps text-texte`}>
          {account.role === "parent" ? (
            <li className="flex flex-wrap gap-x-4">
              {fill(t.compteurs.demandes, { n: String(view.counts.requests) })}
              <Link href={listHref(ADMIN_REQUESTS_PATH, { famille: account.id })} className={link}>
                {t.liens.demandes}
              </Link>
            </li>
          ) : null}
          {view.professional ? (
            <li>{fill(t.compteurs.reponses, { n: String(view.counts.answers) })}</li>
          ) : null}
          {account.role !== "admin" ? (
            <li className="flex flex-wrap gap-x-4">
              {fill(t.compteurs.gardes, { n: String(view.counts.bookings) })}
              <Link href={listHref(ADMIN_BOOKINGS_PATH, { compte: account.id })} className={link}>
                {t.liens.gardes}
              </Link>
            </li>
          ) : null}
        </ul>
      </Section>

      {account.role !== "admin" ? (
        <Section title={t.sections.gardes} icon={CalendrierIcon}>
          {upcoming.length === 0 ? (
            <EmptyState icon={CalendrierIcon} text={t.aucuneGarde} />
          ) : (
            <ul className={`${card} flex list-disc flex-col gap-3 pl-10 text-corps text-texte md:pl-12`}>
              {view.upcoming.map((garde, index) => (
                <li key={garde.bookingId} className="flex flex-col items-start gap-2">
                  <Link href={adminBookingPath(garde.bookingId)} className={`${link} self-start`}>
                    {upcoming[index].line}
                  </Link>
                  {/* Booked at a start the professional proposed (JAM-306, JAM-350): the family's own start, as a record. */}
                  {upcoming[index].record ? <span className="block text-legende">{upcoming[index].record}</span> : null}
                  {/* « Annuler la garde » for Berceo (annulations-back-office): the account is one side, the line names the other. */}
                  <BerceoCancelButton
                    bookingId={garde.bookingId}
                    date={formatDate(garde.nightDate)}
                    family={account.role === "parent" ? name : garde.other.name}
                    professional={account.role === "parent" ? garde.other.name : name}
                  />
                </li>
              ))}
            </ul>
          )}
        </Section>
      ) : null}

      <Section title={t.sections.actions}>
        {account.role === "admin" ? (
          <p className="text-corps text-texte">{t.sansActionAdmin}</p>
        ) : account.deletedAt ? (
          <p className="text-corps text-texte">{t.sansActionSupprime}</p>
        ) : (
          <AccountActions
            userId={account.id}
            name={name}
            lastName={account.lastName}
            suspended={account.suspendedAt !== null}
            deleteBlocked={blocked === "nonSuspendu" || blocked === "gardesAVenir" ? blocked : null}
            upcoming={upcoming}
            reverification={
              canRequestReverification(account, view.professional?.status ?? null)
                ? { reviewedAt: view.professional?.reviewedAt?.toISOString() ?? null }
                : null
            }
          />
        )}
      </Section>

      <Section title={t.sections.historique}>
        {view.journal.length === 0 ? (
          <EmptyState icon={DocumentIcon} text={t.aucunHistorique} />
        ) : (
          <JournalTable entries={view.journal} />
        )}
      </Section>
    </>
  );
}
