import "server-only";

import { and, eq, isNotNull, isNull, sql, type SQL } from "drizzle-orm";

import { db, nightPasses, subscriptions, users } from "@/db";
import { notSuspended } from "@/lib/auth/suspension";
import { nightEnd as nightEndOf } from "@/lib/demandes/night-end";
import { TIME_ZONE } from "@/lib/demandes/rules";
import { sendEmail } from "@/lib/email/send";
import { planEndedEmail } from "@/lib/email/templates";

import { planWords } from "./format";
import { END_EMAILS_STOP_PATH, SUBSCRIPTION_PATH } from "./paths";
import { END_EMAIL_WINDOW_DAYS, NIGHT_PASS_END_EMAIL_HOUR } from "./rules";
import { isSubscribed } from "./subscriptions";

/**
 * The e-mails at the end of a family's plan (JAM-631): one when a
 * subscription that Stripe once charged ends (`terminee`), and one the
 * morning after the night of a one-night pass (the answer Q1). Called every
 * hour by `/api/cron/fin-formules`. The rating invitation after each garde
 * is `src/lib/avis/`, unchanged.
 *
 * Not too many e-mails: each end is claimed once (`end_email_sent_at`) just
 * before its send, and released only when the send fails; Resend's
 * idempotency key keeps a retried send single. An end older than
 * `END_EMAIL_WINDOW_DAYS` owes nothing. No e-mail to a suspended or deleted
 * account, nor to a family who chose « Ne plus recevoir ces mails » (the
 * answer Q3). A family subscribed again when her turn comes keeps her claim
 * and gets nothing.
 */

export type EndEmailOutcome = { sent: number; skipped: number; failed: number };

type Due = { kind: "abonnement" | "nuit"; id: string; userId: string };

function logError(what: string, context: Record<string, unknown>, error?: unknown): void {
  console.error(`[abonnements] ${what}`, {
    ...context,
    error: error instanceof Error ? error.name : error === undefined ? undefined : typeof error,
  });
}

/** The family may get an end e-mail: her account is open and she did not stop them. */
const familyReachable = (userId: SQL) => sql`
  exists (select 1 from users fu where fu.id = ${userId} and fu.role = 'parent' and fu.end_emails_opt_out_at is null)
  and ${notSuspended(userId)}`;

/** Brussels wall-clock now, the form the night's end compares with. */
const localNow = sql`(now() AT TIME ZONE ${TIME_ZONE})`;

/** The night of a pass's booking ends: the night's end of `pb` below, a Brussels wall-clock timestamp. */
const passNightEnd = nightEndOf({ nightDate: sql`pb.night_date`, startTime: sql`pb.start_time`, extraHours: sql`pb.extra_hours` });

/** The twin of `passEndEmailAt` in `./rules.ts`: the day after the night's end, at the hour of the e-mail. */
const passEndEmailAt = sql`(date_trunc('day', ${passNightEnd}) + interval '1 day' + make_interval(hours => ${NIGHT_PASS_END_EMAIL_HOUR}::int))`;

/**
 * The subscriptions owed an end e-mail: ended inside the window, once given
 * a subscription by Stripe and a completed Checkout (`amount_discount` is
 * read from it), so a Checkout that never paid owes none.
 */
async function subscriptionsDue(): Promise<Due[]> {
  const rows = await db.execute<{ id: string; user_id: string }>(sql`
    select s.id, s.user_id
    from subscriptions s
    where s.status = 'terminee'
      and s.end_email_sent_at is null
      and s.user_id is not null
      and s.stripe_subscription_id is not null
      and s.amount_discount is not null
      and s.ended_at > now() - make_interval(days => ${END_EMAIL_WINDOW_DAYS}::int)
      and ${familyReachable(sql`s.user_id`)}
    order by s.ended_at, s.id
  `);
  return rows.rows.map((row) => ({ kind: "abonnement", id: row.id, userId: row.user_id }));
}

/**
 * The passes owed an end e-mail: paid, used by the first booking confirmed
 * after the payment (`passBooking` in `./subscriptions.ts`), whose night
 * ended, from the morning after and inside the window.
 */
async function passesDue(): Promise<Due[]> {
  const rows = await db.execute<{ id: string; user_id: string }>(sql`
    select np.id, np.user_id
    from night_passes np
    join lateral (
      select b.night_date, cr.start_time, cr.extra_hours
      from bookings b
      join care_requests cr on cr.id = b.request_id
      where b.family_user_id = np.user_id and b.confirmed_at >= np.paid_at
      order by b.confirmed_at
      limit 1
    ) pb on true
    where np.status = 'payee'
      and np.end_email_sent_at is null
      and np.user_id is not null
      and ${passEndEmailAt} <= ${localNow}
      and ${passEndEmailAt} > ${localNow} - make_interval(days => ${END_EMAIL_WINDOW_DAYS}::int)
      and ${familyReachable(sql`np.user_id`)}
    order by np.paid_at, np.id
  `);
  return rows.rows.map((row) => ({ kind: "nuit", id: row.id, userId: row.user_id }));
}

/** Claims one end just before its send: two passes never both send it. */
async function claim(due: Due, now: Date): Promise<boolean> {
  const table = due.kind === "abonnement" ? subscriptions : nightPasses;
  const claimed = await db
    .update(table)
    .set({ endEmailSentAt: now })
    .where(and(eq(table.id, due.id), isNull(table.endEmailSentAt)))
    .returning({ id: table.id });
  return claimed.length > 0;
}

/** Gives a claim back after a failed send, so the next pass tries again. */
async function release(due: Due): Promise<void> {
  const table = due.kind === "abonnement" ? subscriptions : nightPasses;
  await db.update(table).set({ endEmailSentAt: null }).where(eq(table.id, due.id));
}

async function send(due: Due, siteUrl: string): Promise<void> {
  const [family] = await db
    .select({ email: users.email, firstName: users.firstName, token: users.endEmailsToken })
    .from(users)
    .where(and(eq(users.id, due.userId), isNull(users.endEmailsOptOutAt)))
    .limit(1);
  if (!family) return;

  let formule: string | null = null;
  if (due.kind === "abonnement") {
    const [row] = await db
      .select({ plan: subscriptions.plan })
      .from(subscriptions)
      .where(and(eq(subscriptions.id, due.id), isNotNull(subscriptions.endedAt)))
      .limit(1);
    if (!row) return;
    formule = planWords(row.plan).name;
  }

  await sendEmail(
    family.email,
    planEndedEmail({
      siteUrl,
      prenom: family.firstName,
      formule,
      url: `${siteUrl}${SUBSCRIPTION_PATH}`,
      optOutUrl: `${siteUrl}${END_EMAILS_STOP_PATH}/${family.token}`,
    }),
    `fin-formule-${due.kind}-${due.id}`,
  );
}

export async function sendEndEmails(now: Date, siteUrl: string): Promise<EndEmailOutcome> {
  let sent = 0;
  let skipped = 0;
  let failed = 0;
  const due = [...(await subscriptionsDue()), ...(await passesDue())];
  for (const item of due) {
    if (!(await claim(item, now))) continue;
    if (await isSubscribed(item.userId, now)) {
      // She took a new plan: the claim stays, and nothing leaves.
      skipped += 1;
      continue;
    }
    try {
      await send(item, siteUrl);
      sent += 1;
    } catch (error) {
      failed += 1;
      logError("end e-mail not sent", { kind: item.kind, id: item.id }, error);
      await release(item).catch((releaseError: unknown) =>
        logError("end e-mail claim not released", { kind: item.kind, id: item.id }, releaseError),
      );
    }
  }
  return { sent, skipped, failed };
}

// ---------------------------------------------------------------------------
// « Ne plus recevoir ces mails » (JAM-631, the answer Q3)
// ---------------------------------------------------------------------------

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Whether the token names an account: a malformed or unknown one reads as false. */
export async function isEndEmailsToken(token: string): Promise<boolean> {
  if (!UUID.test(token)) return false;
  const [row] = await db.select({ id: users.id }).from(users).where(eq(users.endEmailsToken, token)).limit(1);
  return row !== undefined;
}

/** The family stops the end e-mails: set once, and true when the token names an account. */
export async function stopEndEmails(token: string, now: Date): Promise<boolean> {
  if (!UUID.test(token)) return false;
  const [row] = await db
    .update(users)
    .set({ endEmailsOptOutAt: sql`coalesce(${users.endEmailsOptOutAt}, ${now.toISOString()}::timestamptz)` })
    .where(eq(users.endEmailsToken, token))
    .returning({ id: users.id });
  return row !== undefined;
}
