import { and, eq } from "drizzle-orm";

import { words } from "@/content/locale";
import { professionnelle } from "@/content/professionnelle";
import { db, professionalProfiles, users } from "@/db";
import { isCronRequest } from "@/lib/cron";
import { sendEmail } from "@/lib/email/send";
import { signupReminderEmail } from "@/lib/email/templates";
import { SPACES } from "@/lib/auth/routing";
import { loadFileById } from "@/lib/professionnelle/file";
import { reminderToSend } from "@/lib/professionnelle/relance";
import { firstIncompleteStep } from "@/lib/professionnelle/rules";

/*
 * The reminders of an unfinished sign-up (JAM-941), scheduled daily in
 * vercel.json. Vercel's cron sends `Authorization: Bearer <CRON_SECRET>`;
 * anything else gets a 404, like the purge. The rule is in
 * src/lib/professionnelle/relance.ts. The e-mail leaves first, with a key per
 * profile and reminder so Resend sends it once; the count then moves by a
 * conditional UPDATE, and only after a successful send.
 */
export const dynamic = "force-dynamic";

const t = words(professionnelle);

export async function GET(request: Request) {
  const headers = { "cache-control": "no-store" };
  if (!isCronRequest(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return new Response("Not Found", { status: 404, headers });
  }

  const now = new Date();
  const siteUrl = new URL(request.url).origin;
  const rows = await db
    .select({
      id: professionalProfiles.id,
      status: professionalProfiles.status,
      updatedAt: professionalProfiles.updatedAt,
      relanceCount: professionalProfiles.relanceCount,
      suspendedAt: users.suspendedAt,
      deletedAt: users.deletedAt,
      email: users.email,
      firstName: users.firstName,
    })
    .from(professionalProfiles)
    .innerJoin(users, eq(professionalProfiles.userId, users.id))
    .where(eq(professionalProfiles.status, "brouillon"));

  let sent = 0;
  let failed = 0;
  for (const row of rows) {
    const number = reminderToSend(row, now);
    if (!number) continue;
    try {
      const file = await loadFileById(row.id);
      if (!file) continue;
      const etape = t.etapes.titres[firstIncompleteStep(file.state)];
      await sendEmail(
        row.email,
        signupReminderEmail({
          siteUrl,
          prenom: row.firstName,
          etape,
          url: `${siteUrl}${SPACES.professionnel}`,
        }),
        `relance-inscription-${row.id}-${number}`,
      );
      const claimed = await db
        .update(professionalProfiles)
        .set({ relanceCount: number, relanceSentAt: now })
        .where(and(eq(professionalProfiles.id, row.id), eq(professionalProfiles.relanceCount, number - 1)))
        .returning({ id: professionalProfiles.id });
      if (claimed.length > 0) sent += 1;
    } catch (error) {
      failed += 1;
      console.error("[relance-inscription] reminder not sent", {
        error: error instanceof Error ? error.name : typeof error,
      });
    }
  }

  return Response.json({ sent, failed }, { status: failed > 0 ? 500 : 200, headers });
}
