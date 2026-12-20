import { eq } from "drizzle-orm";
import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { CancellationDelay } from "@/components/admin/cancellation-delay";
import { StudentsSwitch } from "@/components/admin/students-switch";
import { admin } from "@/content/admin";
import { words } from "@/content/locale";
import { db, users } from "@/db";
import { ADMIN_SETTINGS_PATH } from "@/lib/admin/paths";
import { requireAccess } from "@/lib/auth/guard";
import { cancellationDelaySetting, studentsSetting } from "@/lib/settings";

const a = words(admin);

export async function generateMetadata(): Promise<Metadata> {
  await requireAccess(ADMIN_SETTINGS_PATH);
  return {
    title: a.reglages.titre,
    robots: { index: false, follow: false },
  };
}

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
 * « Réglages »: the students switch (D-7) and the cancellation delay
 * (annulations-delai-et-motif), moved here from the dossiers page. A 404 to
 * anyone but an admin (D-33).
 */
export default async function ReglagesPage() {
  const user = await requireAccess(ADMIN_SETTINGS_PATH);

  const [setting, delay] = await Promise.all([studentsSetting(), cancellationDelaySetting()]);
  const [changed, delayChanged] = await Promise.all([lastChange(setting), lastChange(delay)]);

  return (
    <AdminShell user={user} title={a.reglages.titre} current="reglages">
      <StudentsSwitch value={setting.value} changed={changed} />
      <CancellationDelay value={delay.value} changed={delayChanged} />
    </AdminShell>
  );
}
