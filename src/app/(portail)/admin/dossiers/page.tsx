import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { QueueTable } from "@/components/admin/queue-table";
import { DocumentIcon } from "@/components/berceo-icons";
import { admin } from "@/content/admin";
import { words } from "@/content/locale";
import { ADMIN_FILES_PATH } from "@/lib/admin/paths";
import { loadQueue } from "@/lib/admin/review";
import { requireAccess } from "@/lib/auth/guard";
import { studentsSetting } from "@/lib/settings";
import { KeepWords } from "@/components/ui/keep-words";

const a = words(admin);

export async function generateMetadata(): Promise<Metadata> {
  await requireAccess(ADMIN_FILES_PATH);
  return {
    title: a.dossiers.titre,
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

/*
 * « Dossiers »: the verification queue (verification-back-office), moved here from the back-office's home,
 * which is now the overview (back-office-admin, D-132). The settings now have
 * their own page, « Réglages ». The overview's
 * « Dossiers en attente de validation » counts this very queue. A 404 to
 * anyone but an admin (D-33).
 */
export default async function DossiersPage() {
  const user = await requireAccess(ADMIN_FILES_PATH);

  const [setting, queue] = await Promise.all([studentsSetting(), loadQueue()]);

  return (
    <AdminShell user={user} title={a.dossiers.titre} current="dossiers">
      {/* One functional icon of Surya's set on the queue's heading (JAM-327). */}
      <h2 className="flex items-center gap-3 font-display text-h2 text-taupe">
        <DocumentIcon aria-hidden className="size-6 shrink-0 text-icone" />
        <span><KeepWords text={a.file.titre} /></span>
      </h2>
      <QueueTable rows={queue} studentsAdmitted={setting.value} />
    </AdminShell>
  );
}
