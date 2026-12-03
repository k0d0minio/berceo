/**
 * Makes or resets the local demo database (JAM-462), migrates it and fills it.
 *
 *   NEON_API_KEY=… BERCEO_DEMO_PASSWORD=… npm run demo:db
 *
 * The database is the Neon branch `local` of the project `uat-berceo`
 * (`.icm/environments.md`). A first run makes it from UAT's default branch. A
 * later run deletes it and makes it again, so each run starts from UAT of
 * today. The script then:
 *
 * 1. reads the branch's Neon Auth (or turns it on) and its two addresses,
 * 2. writes the demo marker on the branch (`src/lib/demo/guard.ts`),
 * 3. writes the three addresses into `.env.local` (`scripts/demo/env.ts`),
 * 4. applies the migrations to the branch, and runs `npm run demo:seed`.
 *
 * It never deletes, marks or writes a branch that is not `local`, or one that
 * is default, primary or protected, and it refuses the production project.
 *
 * `NEON_API_KEY` is the operator's Neon API key, and `BERCEO_DEMO_PASSWORD` the
 * password of the checktest accounts. Both come from BAXTER's keyring for this
 * one command (`.icm/setup/local-demo-database.md`). Neither is stored or
 * printed.
 */
import { spawnSync } from "node:child_process";

import { neon } from "@neondatabase/serverless";

import {
  DEMO_BRANCH_NAME,
  DEMO_MARKER_SCHEMA,
  DEMO_MARKER_TABLE,
  endpointOf,
  hostOf,
  mayUseBranch,
  type NeonBranch,
} from "../../src/lib/demo/guard";
import { fail, writeLocalEnv } from "./env";

/** The Neon project `uat-berceo`. */
const UAT_PROJECT_ID = "dawn-scene-70949411";
/** The Neon project `berceo`: production. Never touched. */
const PRODUCTION_PROJECT_ID = "tiny-cell-08223046";

const PROJECT_ID = process.env.NEON_DEMO_PROJECT_ID || UAT_PROJECT_ID;
const API = "https://console.neon.tech/api/v2";

type ApiResult<T> = { ok: true; status: number; body: T } | { ok: false; status: number; text: string };

async function neonApi<T>(method: string, path: string, body?: unknown): Promise<ApiResult<T>> {
  const key = process.env.NEON_API_KEY;
  if (!key) fail("NEON_API_KEY is not set. See .icm/setup/local-demo-database.md.");
  const response = await fetch(`${API}${path}`, {
    method,
    headers: { authorization: `Bearer ${key}`, accept: "application/json", "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) return { ok: false, status: response.status, text: await response.text() };
  const text = await response.text();
  return { ok: true, status: response.status, body: (text ? JSON.parse(text) : {}) as T };
}

async function neonOk<T>(method: string, path: string, body?: unknown): Promise<T> {
  const result = await neonApi<T>(method, path, body);
  if (!result.ok) fail(`Neon API ${method} ${path}: ${result.status} ${result.text}`);
  return result.body;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function findBranch(): Promise<NeonBranch | null> {
  const { branches } = await neonOk<{ branches: NeonBranch[] }>("GET", `/projects/${PROJECT_ID}/branches`);
  return branches.find((branch) => branch.name === DEMO_BRANCH_NAME) ?? null;
}

async function waitReady(branchId: string): Promise<NeonBranch> {
  for (let i = 0; i < 90; i++) {
    const { branch } = await neonOk<{ branch: NeonBranch & { current_state?: string } }>(
      "GET",
      `/projects/${PROJECT_ID}/branches/${branchId}`,
    );
    if (branch.current_state === "ready") return branch;
    await sleep(2000);
  }
  fail("the branch is not ready after three minutes.");
}

/** Deletes the branch `local` when it exists, then makes it again from UAT's default branch. */
async function makeBranch(): Promise<NeonBranch> {
  const existing = await findBranch();
  if (existing) {
    if (!mayUseBranch(existing)) fail(`refused: the branch ${existing.name} is default, primary or protected.`);
    await neonOk("DELETE", `/projects/${PROJECT_ID}/branches/${existing.id}`);
    console.log(`[demo] deleted the branch ${DEMO_BRANCH_NAME}`);
    for (let i = 0; i < 30 && (await findBranch()); i++) await sleep(2000);
  }
  const made = await neonOk<{ branch: NeonBranch }>("POST", `/projects/${PROJECT_ID}/branches`, {
    branch: { name: DEMO_BRANCH_NAME },
    endpoints: [{ type: "read_write" }],
  });
  console.log(`[demo] made the branch ${DEMO_BRANCH_NAME} from UAT's default branch`);
  const branch = await waitReady(made.branch.id);
  if (!mayUseBranch(branch)) fail(`refused: the branch ${branch.name} is default, primary or protected.`);
  return branch;
}

async function connectionUris(branchId: string): Promise<{ pooled: string; direct: string }> {
  const { databases } = await neonOk<{ databases: { name: string; owner_name: string }[] }>(
    "GET",
    `/projects/${PROJECT_ID}/branches/${branchId}/databases`,
  );
  const database = databases.find((d) => d.name === "neondb") ?? databases[0];
  if (!database) fail("the branch has no database.");
  const uri = async (pooled: boolean) => {
    const query = new URLSearchParams({
      branch_id: branchId,
      database_name: database.name,
      role_name: database.owner_name,
      pooled: String(pooled),
    });
    const { uri } = await neonOk<{ uri: string }>("GET", `/projects/${PROJECT_ID}/connection_uri?${query}`);
    return uri;
  };
  return { pooled: await uri(true), direct: await uri(false) };
}

/** The branch's own Neon Auth address. A branch made from UAT has one, or the script turns it on. */
async function authBaseUrl(branchId: string): Promise<string> {
  const path = `/projects/${PROJECT_ID}/branches/${branchId}/auth`;
  const read = await neonApi<{ base_url?: string }>("GET", path);
  if (read.ok && read.body.base_url) return read.body.base_url;
  const made = await neonApi<{ base_url?: string }>("POST", path, { auth_provider: "better_auth" });
  if (made.ok && made.body.base_url) {
    console.log("[demo] turned on Neon Auth on the branch");
    return made.body.base_url;
  }
  fail(
    `the branch has no Neon Auth address (GET ${read.status}, POST ${made.status}). ` +
      "Turn on Auth for the branch local in the Neon console, then run npm run demo:db again.",
  );
}

async function mark(direct: string, branch: NeonBranch): Promise<void> {
  const endpoint = endpointOf(hostOf(direct));
  if (!endpoint) fail("the branch address is not a Neon endpoint.");
  const sql = neon(direct);
  await sql(`create schema if not exists ${DEMO_MARKER_SCHEMA}`);
  await sql(
    `create table if not exists ${DEMO_MARKER_SCHEMA}.${DEMO_MARKER_TABLE} (
       branch_id text primary key,
       branch_name text not null,
       endpoint_host text not null,
       made_at timestamptz not null default now())`,
  );
  await sql(
    `insert into ${DEMO_MARKER_SCHEMA}.${DEMO_MARKER_TABLE} (branch_id, branch_name, endpoint_host)
     values ($1, $2, $3)
     on conflict (branch_id) do update set branch_name = excluded.branch_name, endpoint_host = excluded.endpoint_host`,
    [branch.id, branch.name, endpoint],
  );
}

function run(command: string, args: string[], env: NodeJS.ProcessEnv): void {
  const result = spawnSync(command, args, { stdio: "inherit", env });
  if (result.status !== 0) fail(`${command} ${args.join(" ")} failed.`);
}

async function main(): Promise<void> {
  if (PROJECT_ID === PRODUCTION_PROJECT_ID) fail("refused: the project is production.");
  if (process.env.VERCEL || process.env.VERCEL_ENV) fail("refused: this is a Vercel build.");

  const branch = await makeBranch();
  const { pooled, direct } = await connectionUris(branch.id);
  const authUrl = await authBaseUrl(branch.id);
  await mark(direct, branch);
  console.log(`[demo] marked the branch ${DEMO_BRANCH_NAME} as the demo database`);
  writeLocalEnv({ DATABASE_URL: pooled, DATABASE_URL_UNPOOLED: direct, NEON_AUTH_BASE_URL: authUrl });
  console.log("[demo] wrote the addresses of the branch into .env.local");

  // The seed's guard first: it refuses a database without the marker, before any migration.
  run("npx", ["tsx", "--conditions=react-server", "scripts/demo/seed.ts", "--check"], process.env);
  run("npx", ["drizzle-kit", "migrate"], { ...process.env, DATABASE_URL: direct });
  run("npx", ["tsx", "--conditions=react-server", "scripts/demo/seed.ts"], process.env);
}

main().catch((error: unknown) => fail(error instanceof Error ? error.message : String(error)));
