import type { Metadata } from "next";

import { SpaceHeading } from "@/components/shell/space-shell";
import { FilterLinks, ListArea, ListPending, listHref, Pager } from "@/components/admin/list-controls";
import { PaymentsTable } from "@/components/admin/payments-table";
import { RecentPaymentsTable } from "@/components/admin/recent-payments-table";
import { RegistrationFeesTable } from "@/components/admin/registration-fees-table";
import { DocumentIcon } from "@/components/berceo-icons";
import { EmptyState } from "@/components/ui/empty-state";
import { KeepWords } from "@/components/ui/keep-words";
import { admin } from "@/content/admin";
import { words } from "@/content/locale";
import { recentPayments } from "@/lib/admin/accounts";
import { RECENT_PERIOD, journalPage, recentPaymentCutoff } from "@/lib/admin/rules";
import { requireAccess } from "@/lib/auth/guard";
import { paidRegistrationFees } from "@/lib/frais-inscription/fees";
import { ADMIN_PAYMENTS_PATH } from "@/lib/paiements/paths";
import { readPayments, type PaymentsView } from "@/lib/paiements/payments";
import { isToRefundFilter, TO_REFUND } from "@/lib/paiements/rules";

const a = words(admin);

export async function generateMetadata(): Promise<Metadata> {
  await requireAccess(ADMIN_PAYMENTS_PATH);
  return {
    title: a.paiements.titre,
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

/** The list's three filters, one at a time (D-133, D-164). */
type Filter = "tous" | "recents" | "aRembourser";

/*
 * « Paiements des frais de service » (frais-de-service, D-93): every fee,
 * newest first, 50 per page like the journal, with « Rembourser les frais »
 * on a paid one (D-101). `?periode=7j` keeps the fees paid in the last 7
 * days: the overview's « Paiements récents » counts exactly those
 * (back-office-admin, D-133). `?statut=a-rembourser` keeps the fees a
 * professional's cancellation left unrefunded (D-162, D-164), and wins over
 * `periode`. A 404 to anyone but an admin (D-33). Families and professionals
 * see no payment history anywhere (I-05 NON).
 */
export default async function PaiementsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; periode?: string; statut?: string }>;
}) {
  const user = await requireAccess(ADMIN_PAYMENTS_PATH);
  const params = await searchParams;
  const page = journalPage(params.page);
  const filter: Filter = isToRefundFilter(params.statut)
    ? "aRembourser"
    : params.periode === RECENT_PERIOD
      ? "recents"
      : "tous";
  const now = new Date();
  const view: PaymentsView =
    filter === "aRembourser"
      ? { kind: "aRembourser" }
      : filter === "recents"
        ? { kind: "depuis", since: recentPaymentCutoff(now) }
        : { kind: "tous" };
  const [{ rows, pages }, registrationFeeRows, recent] = await Promise.all([
    readPayments(page, view),
    paidRegistrationFees(),
    recentPayments(now),
  ]);
  const t = a.paiements;
  const href = (n: number, to: Filter = filter) =>
    listHref(ADMIN_PAYMENTS_PATH, {
      periode: to === "recents" ? RECENT_PERIOD : null,
      statut: to === "aRembourser" ? TO_REFUND : null,
      page: n > 1 ? String(n) : null,
    });
  const empty = { tous: t.vide, recents: t.videRecents, aRembourser: t.videARembourser }[filter];

  return (
    <>
      <SpaceHeading user={user} title={t.titre} />
      <h2 className="font-display text-h2 text-texte"><KeepWords text={t.recents.titre} /></h2>
      {recent.length === 0 ? (
        <EmptyState icon={DocumentIcon} text={t.recents.vide} className="max-w-none" />
      ) : (
        <RecentPaymentsTable rows={recent} />
      )}
      <h2 className="font-display text-h2 text-texte"><KeepWords text={t.titre} /></h2>
      <ListPending>
      <FilterLinks
        label={t.filtres.libelle}
        options={[
          { label: t.filtres.tous, href: href(1, "tous"), current: filter === "tous" },
          { label: t.filtres.recents, href: href(1, "recents"), current: filter === "recents" },
          { label: t.filtres.aRembourser, href: href(1, "aRembourser"), current: filter === "aRembourser" },
        ]}
      />
      <ListArea>
      {rows.length === 0 ? (
        <EmptyState icon={DocumentIcon} text={empty} className="max-w-none" />
      ) : (
        <PaymentsTable rows={rows} now={now} />
      )}
      <Pager page={page} pages={pages} href={(n) => href(n)} />
      <h2 className="font-display text-h2 text-texte"><KeepWords text={a.fraisInscription.listeTitre} /></h2>
      {registrationFeeRows.length === 0 ? (
        <EmptyState icon={DocumentIcon} text={a.fraisInscription.vide} className="max-w-none" />
      ) : (
        <RegistrationFeesTable rows={registrationFeeRows} />
      )}
      </ListArea>
      </ListPending>
    </>
  );
}
