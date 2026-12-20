/**
 * Warn every professionnelle whose file is submitted before a new version of the declarations.
 *
 *   npm run declarations:notice -- --version <target version> --summary "<what changes>"
 *
 * Run by hand, before the version bump, against the database `DATABASE_URL`
 * names (the local env file, or the shell) and with `RESEND_API_KEY` and
 * `EMAIL_FROM`. It mails each professionnelle whose profile status is in
 * RENEWING_STATUSES, whose last acceptance is not of the target version and
 * whose account is neither suspended nor deleted, through sendEmail, and
 * records the target in `professional_profiles.declarations_notice_version`.
 * A second run sends nothing. Exit 1 on a missing argument or a failed send.
 */
import { config } from "dotenv";
import { desc, eq, inArray } from "drizzle-orm";

import { siteUrl } from "../src/app/site";
import { db, professionalDeclarations, professionalProfiles, users } from "../src/db";
import { sendEmail } from "../src/lib/email/send";
import { declarationsNoticeEmail } from "../src/lib/email/templates";
import { noticeRecipients } from "../src/lib/professionnelle/declarations-notice";
import { RENEWING_STATUSES } from "../src/lib/professionnelle/rules";

config({ path: ".env.local" });
config({ path: ".env" });

function argument(name: string): string | null {
  const at = process.argv.indexOf(`--${name}`);
  const value = at >= 0 ? process.argv[at + 1]?.trim() : "";
  return value || null;
}

async function main(): Promise<number> {
  const version = argument("version");
  const summary = argument("summary");
  if (!version || !summary) {
    console.error('usage: npm run declarations:notice -- --version <target version> --summary "<what changes>"');
    return 1;
  }

  const profiles = await db
    .select({
      profileId: professionalProfiles.id,
      status: professionalProfiles.status,
      noticeVersion: professionalProfiles.declarationsNoticeVersion,
      suspendedAt: users.suspendedAt,
      deletedAt: users.deletedAt,
      email: users.email,
      firstName: users.firstName,
    })
    .from(professionalProfiles)
    .innerJoin(users, eq(users.id, professionalProfiles.userId))
    .where(inArray(professionalProfiles.status, [...RENEWING_STATUSES]));
  const accepted = await db
    .select({ profileId: professionalDeclarations.profileId, version: professionalDeclarations.version })
    .from(professionalDeclarations)
    .orderBy(desc(professionalDeclarations.acceptedAt));
  const latest = new Map<string, string>();
  for (const row of accepted) if (!latest.has(row.profileId)) latest.set(row.profileId, row.version);

  const recipients = noticeRecipients(
    profiles.map((p) => ({ ...p, version: latest.get(p.profileId) ?? null })),
    version,
  );

  let sent = 0;
  let failed = 0;
  for (const to of recipients) {
    try {
      await sendEmail(
        to.email,
        declarationsNoticeEmail({ siteUrl, prenom: to.firstName, resume: summary }),
        `declarations-notice-${to.profileId}-${version}`,
      );
      await db
        .update(professionalProfiles)
        .set({ declarationsNoticeVersion: version })
        .where(eq(professionalProfiles.id, to.profileId));
      sent += 1;
    } catch (error) {
      failed += 1;
      console.error(`notice not sent to ${to.profileId}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  console.log(`${sent} notice(s) sent for ${version}, ${failed} failed, ${profiles.length - recipients.length} skipped`);
  return failed > 0 ? 1 : 0;
}

main().then(
  (code) => process.exit(code),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
