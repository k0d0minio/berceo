import { eq } from "drizzle-orm";
import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { CancellationDelay } from "@/components/admin/cancellation-delay";
import { QueueTable } from "@/components/admin/queue-table";
import { StudentsSwitch } from "@/components/admin/students-switch";
import { DocumentIcon } from "@/components/berceo-icons";
import { admin } from "@/content/admin";
import { words } from "@/content/locale";
import { db, users } from "@/db";
import { ADMIN_FILES_PATH } from "@/lib/admin/paths";
import { loadQueue } from "@/lib/admin/review";
import { requireAccess } from "@/lib/auth/guard";
import { cancellationDelaySetting, studentsSetting } from "@/lib/settings";
import { KeepWords } from "@/components/ui/keep-words";

const a = words(admin);

export const metadata: Metadata = {
  title: a.dossiers.titre,
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const dateTime = new Intl.DateTimeFormat("fr-BE", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/Brussels",
});

/** When a setting last changed and who changed it, for the page; null when never. */
async function lastChange(setting: {
  updatedAt: Date | null;
  updatedBy: string | null;
}): Promise<{ date: string; name: string } | null> {
  if (!setting.updatedAt) return null;
  const [author] = setting.updatedBy
    ? await db
        .select({ firstName: users.firstName, lastName: users.lastName })
        .from(users)
        .where(eq(users.id, setting.updatedBy))
        .limit(1)
    : [];
  return {
    date: dateTime.format(setting.updatedAt),
    name: author ? `${author.firstName} ${author.lastName}` : "",
  };
}

/*
 * « Dossiers »: the verification queue (verification-back-office) and the
 * students switch (D-7), unchanged, moved here from the back-office's home,
 * which is now the overview (back-office-admin, D-132), and under it the
 * cancellation delay (annulations-delai-et-motif). The overview's
 * « Dossiers en attente de validation » counts this very queue. A 404 to
 * anyone but an admin (D-33).
 */
export default async function DossiersPage() {
  const user = await requireAccess(ADMIN_FILES_PATH);

  const [setting, delay, queue] = await Promise.all([studentsSetting(), cancellationDelaySetting(), loadQueue()]);
  const [changed, delayChanged] = await Promise.all([lastChange(setting), lastChange(delay)]);

  return (
    <AdminShell user={user} title={a.dossiers.titre} current="dossiers">
      {/* One functional icon of Surya's set on the queue's heading (JAM-327). */}
      <h2 className="flex items-center gap-3 font-display text-h2 text-taupe">
        <DocumentIcon aria-hidden className="size-6 shrink-0 text-icone" />
        <span><KeepWords text={a.file.titre} /></span>
      </h2>
      <QueueTable rows={queue} studentsAdmitted={setting.value} />
      <h2 className="font-display text-h2 text-taupe"><KeepWords text={a.reglages.titre} /></h2>
      <StudentsSwitch value={setting.value} changed={changed} />
      <CancellationDelay value={delay.value} changed={delayChanged} />
    </AdminShell>
  );
}
