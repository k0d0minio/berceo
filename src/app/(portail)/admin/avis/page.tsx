import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { listHref, Pager } from "@/components/admin/list-controls";
import { RatingsTable } from "@/components/avis/ratings-table";
import { CoeursIcon } from "@/components/berceo-icons";
import { EmptyState } from "@/components/ui/empty-state";
import { admin } from "@/content/admin";
import { words } from "@/content/locale";
import { requireAccess } from "@/lib/auth/guard";
import { ADMIN_RATINGS_PATH } from "@/lib/avis/paths";
import { ADMIN_PAGE_SIZE, adminRatingCount, adminRatings } from "@/lib/avis/ratings";

const a = words(admin);

export async function generateMetadata(): Promise<Metadata> {
  await requireAccess(ADMIN_RATINGS_PATH);
  return {
    title: a.avis.titre,
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

/*
 * « Avis après les gardes » (avis-etoiles, G-03, D-118): every rating, published
 * or not, newest first, 50 a page. Read-only: it writes and journals nothing;
 * back-office-admin reaches it from the back-office's navigation. A 404 to anyone but
 * an admin (D-33).
 */
export default async function AvisPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await requireAccess(ADMIN_RATINGS_PATH);
  const { page: pageParam } = await searchParams;
  const total = await adminRatingCount();
  const pages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const requested = Number.parseInt(pageParam ?? "1", 10);
  const page = Number.isInteger(requested) ? Math.min(Math.max(requested, 1), pages) : 1;
  const rows = await adminRatings(page);

  return (
    <AdminShell user={user} title={a.avis.titre} current="avis">
      <p className="max-w-[54ch] text-corps text-taupe">{a.avis.intro}</p>
      {rows.length === 0 ? (
        <EmptyState icon={CoeursIcon} text={a.avis.vide} />
      ) : (
        <RatingsTable rows={rows} />
      )}
      <Pager page={page} pages={pages} href={(n) => listHref(ADMIN_RATINGS_PATH, { page: n > 1 ? String(n) : null })} />
    </AdminShell>
  );
}
