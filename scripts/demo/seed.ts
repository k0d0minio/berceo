/**
 * Fills the local demo database (JAM-462). It empties the tables of the app
 * first, so a new run resets the demo to its first state.
 *
 *   BERCEO_DEMO_PASSWORD=… npm run demo:seed   empty and fill
 *   npm run demo:seed -- --check               the guard only: exit 0 when the seed may run
 *
 * It reads its database from `.env.local` only, and refuses any database that
 * is not the marked Neon branch `local` (`src/lib/demo/guard.ts`): never UAT,
 * the preview database or production.
 *
 * What it does on that branch:
 * - It empties every table of the app but `app_settings`, and deletes each
 *   Neon Auth identity copied from UAT, except the `test+berceo-*` accounts
 *   (Q2, Jamie, 2026-12-03: only invented people stay).
 * - It makes the three sign-in accounts `test+berceo-<role>@jamienisbet.com`
 *   (Q1, Jamie, 2026-12-03). An identity that the copy of UAT did not bring is
 *   signed up on the branch's own Neon Auth with `BERCEO_DEMO_PASSWORD`, and
 *   its address is marked as confirmed. A kept identity keeps its password.
 * - It writes the data set of `src/lib/demo/data.ts`.
 *
 * It calls no Stripe and no Resend. Its only calls go to the branch: its
 * database and its Neon Auth. No value of `.env.local` is printed.
 */
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

import type { UserRole } from "../../src/db/schema";
import { KEPT_IDENTITY_PATTERN, signInAddress } from "../../src/lib/demo/accounts";
import { brusselsToday, buildDemoData, type DemoIdentities } from "../../src/lib/demo/data";
import {
  DEMO_MARKER_SCHEMA,
  DEMO_MARKER_TABLE,
  refusalMessage,
  seedRefusal,
  type Marker,
} from "../../src/lib/demo/guard";
import { fail, loadLocalEnv } from "./env";

/** The query function of the branch: rows as objects. */
type Query = NeonQueryFunction<false, false>;

/** The tables of the app that the seed keeps: the founders' settings. */
const KEPT_TABLES = new Set(["app_settings", "__drizzle_migrations"]);

/** The local dev server, sent as the origin of a sign-up. */
const LOCAL_ORIGIN = "http://localhost:3000";

const NAMES: Record<UserRole, string> = {
  admin: "Camille Lambert",
  parent: "Laura Janssens",
  professionnel: "Amélie Renard",
};

async function guard(): Promise<string> {
  if (!loadLocalEnv()) fail("refused: .env.local does not exist. Run npm run demo:db first.");
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  let markers: Marker[] | null = null;
  if (url) {
    const query = neon(url);
    const [table] = await query(
      `select to_regclass('${DEMO_MARKER_SCHEMA}.${DEMO_MARKER_TABLE}') is not null as present`,
    );
    if (table?.present) {
      const rows = await query(`select branch_name, endpoint_host from ${DEMO_MARKER_SCHEMA}.${DEMO_MARKER_TABLE}`);
      markers = rows.map((row) => ({ branchName: String(row.branch_name), endpointHost: String(row.endpoint_host) }));
    }
  }
  const refusal = seedRefusal({ env: process.env, url, markers });
  if (refusal) fail(refusalMessage(refusal));
  return url!;
}

async function identityOf(query: Query, email: string): Promise<string | null> {
  const rows = await query(`select id::text as id from neon_auth."user" where lower(email) = $1 limit 1`, [email]);
  return rows[0] ? String(rows[0].id) : null;
}

/** The Neon Auth id of a sign-in account: kept from the copy of UAT, or signed up on the branch. */
async function signInIdentity(query: Query, role: UserRole): Promise<string> {
  const email = signInAddress(role);
  let id = await identityOf(query, email);
  if (!id) {
    const password = process.env.BERCEO_DEMO_PASSWORD;
    if (!password) fail(`BERCEO_DEMO_PASSWORD is not set, and ${email} has no identity on the branch.`);
    const base = process.env.NEON_AUTH_BASE_URL?.replace(/\/$/, "");
    if (!base) fail("NEON_AUTH_BASE_URL of .env.local is empty. Run npm run demo:db.");
    const response = await fetch(`${base}/sign-up/email`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: LOCAL_ORIGIN },
      body: JSON.stringify({ email, password, name: NAMES[role] }),
    });
    if (!response.ok) fail(`the sign-up of ${email} on the branch's Neon Auth failed: ${response.status}.`);
    id = await identityOf(query, email);
    if (!id) fail(`the sign-up of ${email} made no identity on the branch.`);
    console.log(`[demo] signed up ${email} on the branch's Neon Auth`);
  }
  await query(`update neon_auth."user" set "emailVerified" = true where id::text = $1`, [id]);
  return id;
}

async function main(): Promise<void> {
  const url = await guard();
  if (process.argv.includes("--check")) {
    console.log("[demo] the guard passed: this is the local demo database");
    return;
  }
  process.env.DATABASE_URL = url;
  const query = neon(url);

  // 1. Empty the app, and the identities copied from UAT.
  const tables = (await query(`select tablename from pg_tables where schemaname = 'public'`))
    .map((row) => String(row.tablename))
    .filter((name) => !KEPT_TABLES.has(name));
  await query(`alter table admin_journal disable trigger admin_journal_no_truncate`);
  try {
    await query(`truncate table ${tables.map((name) => `"${name}"`).join(", ")} cascade`);
  } finally {
    await query(`alter table admin_journal enable trigger admin_journal_no_truncate`);
  }
  await query(`delete from neon_auth.session`);
  await query(`delete from neon_auth."user" where lower(email) not like $1`, [KEPT_IDENTITY_PATTERN]);
  console.log(`[demo] emptied ${tables.length} tables and the identities copied from UAT`);

  // 2. The three sign-in accounts.
  const identities: DemoIdentities = {
    admin: await signInIdentity(query, "admin"),
    parent: await signInIdentity(query, "parent"),
    professionnel: await signInIdentity(query, "professionnel"),
  };

  // 3. The data set, in one batch.
  const { rows, accounts } = buildDemoData(brusselsToday(), identities);
  const { db, ...t } = await import("../../src/db");
  const inserts = [
    db.insert(t.users).values(rows.users),
    db.insert(t.userConsents).values(rows.userConsents),
    db.insert(t.familyProfiles).values(rows.familyProfiles),
    db.insert(t.professionalProfiles).values(rows.professionalProfiles),
    db.insert(t.professionalCommunes).values(rows.professionalCommunes),
    db.insert(t.professionalReach).values(rows.professionalReach),
    db.insert(t.professionalDocuments).values(rows.professionalDocuments),
    db.insert(t.professionalDeclarations).values(rows.professionalDeclarations),
    db.insert(t.professionalAvailability).values(rows.professionalAvailability),
    db.insert(t.registrationFees).values(rows.registrationFees),
    db.insert(t.subscriptions).values(rows.subscriptions),
    db.insert(t.nightPasses).values(rows.nightPasses),
    db.insert(t.careRequests).values(rows.careRequests),
    db.insert(t.careRequestApplications).values(rows.applications),
    db.insert(t.bookings).values(rows.bookings),
    db.insert(t.payments).values(rows.payments),
    db.insert(t.conversations).values(rows.conversations),
    db.insert(t.messages).values(rows.messages),
    db.insert(t.ratings).values(rows.ratings),
    db.insert(t.ratingInvitations).values(rows.ratingInvitations),
    db.insert(t.favourites).values(rows.favourites),
    db.insert(t.credits).values(rows.credits),
    db.insert(t.adminJournal).values(rows.adminJournal),
  ] as const;
  await db.batch(inserts);

  const counts = Object.entries(rows)
    .map(([name, list]) => `${name} ${list.length}`)
    .join(", ");
  console.log(`[demo] filled: ${counts}`);

  console.log("\nThe sign-in accounts. Sign in on http://localhost:3000/connexion: the password is in BAXTER's");
  console.log("data, the code of a professional or a founder comes to the test+ mailbox.\n");
  for (const account of accounts.filter((a) => a.signIn)) {
    console.log(`  ${account.role.padEnd(13)} ${account.email.padEnd(40)} ${account.name.padEnd(18)} ${account.note}`);
  }
  console.log("\nThe invented people. They cannot sign in:\n");
  for (const account of accounts.filter((a) => !a.signIn)) {
    console.log(`  ${account.role.padEnd(13)} ${account.email.padEnd(56)} ${account.name.padEnd(18)} ${account.note}`);
  }
}

main().then(
  () => process.exit(0),
  (error: unknown) => fail(error instanceof Error ? (error.stack ?? error.message) : String(error)),
);
