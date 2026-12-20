import type { Metadata } from "next";
import Link from "next/link";

import { AccountsTable } from "@/components/admin/accounts-table";
import { AdminShell } from "@/components/admin/admin-shell";
import { FilterLinks, ListArea, ListPending, listHref, Pager } from "@/components/admin/list-controls";
import { OursonIcon } from "@/components/berceo-icons";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { admin } from "@/content/admin";
import { fill, words } from "@/content/locale";
import { searchAccounts } from "@/lib/admin/accounts";
import { ADMIN_USERS_PATH } from "@/lib/admin/paths";
import { ROLE_FILTERS, SEARCH_MAX, journalPage, roleFilter } from "@/lib/admin/rules";
import { requireAccess } from "@/lib/auth/guard";

const a = words(admin);

export async function generateMetadata(): Promise<Metadata> {
  await requireAccess(ADMIN_USERS_PATH);
  return {
    title: a.utilisateurs.titre,
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

/*
 * « Gestion des utilisateurs » (the guide, « Le backoffice »): one search box
 * that finds an account by first name, last name, full name, e-mail or phone
 * in any notation (back-office-admin), or the newest accounts when it is
 * empty; 50 a page. A deleted account is never listed. A GET form, so a search
 * is an address. A 404 to anyone but an admin (D-33).
 */
export default async function UtilisateursPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string; page?: string }>;
}) {
  const user = await requireAccess(ADMIN_USERS_PATH);
  const params = await searchParams;
  const q = (params.q ?? "").slice(0, SEARCH_MAX).trim();
  const role = roleFilter(params.role);
  const page = journalPage(params.page);
  const { rows, pages } = await searchAccounts(q, page, role);
  const t = a.utilisateurs;
  const href = (next: string | null, n = 1) =>
    listHref(ADMIN_USERS_PATH, { q, role: next, page: n > 1 ? String(n) : null });

  return (
    <AdminShell user={user} title={t.titre} current="utilisateurs">
      <form action={ADMIN_USERS_PATH} method="get" role="search" className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex flex-1 flex-col gap-2">
          <label htmlFor="recherche-utilisateur" className="text-corps font-semibold text-taupe">
            {t.recherche}
          </label>
          <Input id="recherche-utilisateur" name="q" type="search" defaultValue={q} maxLength={SEARCH_MAX} />
        </div>
        {role ? <input type="hidden" name="role" value={role} /> : null}
        <Button type="submit">{t.rechercher}</Button>
      </form>
      <ListPending>
      <FilterLinks
        label={t.filtres.libelle}
        options={[
          { label: t.filtres.tous, href: href(null), current: role === null },
          ...ROLE_FILTERS.map((filter) => ({ label: t.filtres[filter], href: href(filter), current: role === filter })),
        ]}
      />
      <ListArea>
      {q ? (
        <div className="flex flex-wrap items-center gap-6">
          <p className="text-corps text-taupe">{fill(t.resultats, { q })}</p>
          <Link href={listHref(ADMIN_USERS_PATH, { role })} className="text-corps font-semibold text-taupe underline underline-offset-4">
            {t.effacer}
          </Link>
        </div>
      ) : (
        <p className="text-corps text-taupe">{t.recents}</p>
      )}
      {rows.length === 0 ? (
        <EmptyState icon={OursonIcon} text={t.vide} />
      ) : (
        <AccountsTable rows={rows} />
      )}
      <Pager page={page} pages={pages} href={(n) => href(role, n)} />
      </ListArea>
      </ListPending>
    </AdminShell>
  );
}
