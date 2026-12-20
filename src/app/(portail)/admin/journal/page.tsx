import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { JournalTable } from "@/components/admin/journal-table";
import { listHref, Pager } from "@/components/admin/list-controls";
import { DocumentIcon } from "@/components/berceo-icons";
import { EmptyState } from "@/components/ui/empty-state";
import { admin } from "@/content/admin";
import { words } from "@/content/locale";
import { readJournal } from "@/lib/admin/journal";
import { journalPage } from "@/lib/admin/rules";
import { requireAccess } from "@/lib/auth/guard";
import { ADMIN_JOURNAL_PATH } from "@/lib/admin/paths";

const a = words(admin);

export async function generateMetadata(): Promise<Metadata> {
  await requireAccess(JOURNAL);
  return {
    title: a.journal.titre,
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

const JOURNAL = ADMIN_JOURNAL_PATH;

/*
 * "Journal des actions administratives" (verification-back-office): every
 * admin action, newest first, 50 per page. It cannot be edited or deleted,
 * here or in the database (D-54). A 404 to anyone but an admin (D-33).
 */
export default async function JournalPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await requireAccess(JOURNAL);
  const page = journalPage((await searchParams).page);
  const { entries, pages } = await readJournal(page);

  return (
    <AdminShell user={user} title={a.journal.titre} current="journal">
      {entries.length === 0 ? (
        <EmptyState icon={DocumentIcon} text={a.journal.vide} />
      ) : (
        <JournalTable entries={entries} />
      )}
      <Pager page={page} pages={pages} href={(n) => listHref(JOURNAL, { page: n > 1 ? String(n) : null })} />
    </AdminShell>
  );
}
