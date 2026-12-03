/**
 * The walls of the local demo database (JAM-462). The demo seed empties every
 * table of its database before it fills them, so it runs only on the Neon
 * branch `local` of the project `uat-berceo`, which `npm run demo:db` makes.
 *
 * 1. Not on Vercel and not in a production build.
 * 2. The database carries the demo marker: the table `berceo_demo.marker`.
 *    Only `npm run demo:db` writes it, on the branch `local` that it made, after
 *    the Neon API said that the branch is not a default, primary or protected
 *    branch. UAT, the preview database and production never have it.
 * 3. The marker names the branch `local`, and its endpoint host is the host of
 *    the database address. A marker copied to another branch does not match.
 * 4. The database address is not the UAT, preview or production address, when
 *    the shell knows one of them.
 *
 * The rules are pure. `scripts/demo/` reads the facts and obeys the answer.
 */

/** The Neon branch of `uat-berceo` that holds the local demo. */
export const DEMO_BRANCH_NAME = "local";

/** The schema and the table of the marker. Outside Drizzle: no migration makes them. */
export const DEMO_MARKER_SCHEMA = "berceo_demo";
export const DEMO_MARKER_TABLE = "marker";

/** The variables that name a shared database. The seed refuses each of them. */
export const SHARED_DATABASE_VARIABLES = [
  "UAT_DATABASE_URL",
  "PREVIEW_DATABASE_URL",
  "PRODUCTION_DATABASE_URL",
] as const;

export type GuardEnv = Partial<Record<string, string | undefined>>;

/** One row of the marker table. */
export type Marker = { branchName: string; endpointHost: string };

export type SeedFacts = {
  /** The environment of the process, after `.env.local` was read. */
  env: GuardEnv;
  /** The database address that the seed will write to. */
  url: string | undefined;
  /** The rows of the marker table, or null when the table does not exist. */
  markers: Marker[] | null;
};

export type SeedRefusal =
  | "vercel"
  | "production"
  | "no-url"
  | "shared-database"
  | "no-marker"
  | "wrong-branch"
  | "wrong-endpoint";

/** The host of a Postgres address, lower-cased, or null when it is not an address. */
export function hostOf(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host || null;
  } catch {
    return null;
  }
}

/**
 * The Neon endpoint id of a host: `ep-cool-name-123456` for both the direct
 * host and the pooled host (`ep-…-pooler.region.aws.neon.tech`). Null for a
 * host that is not a Neon endpoint.
 */
export function endpointOf(host: string | null): string | null {
  if (!host) return null;
  const match = /^(ep-[a-z0-9-]+?)(?:-pooler)?\./.exec(host);
  return match ? match[1] : null;
}

/** Why the seed must not run, or null when it may. */
export function seedRefusal(facts: SeedFacts): SeedRefusal | null {
  const { env } = facts;
  if (env.VERCEL || env.VERCEL_ENV || env.VERCEL_TARGET_ENV) return "vercel";
  if (env.NODE_ENV === "production") return "production";

  const host = hostOf(facts.url);
  if (!host) return "no-url";
  const endpoint = endpointOf(host);

  for (const name of SHARED_DATABASE_VARIABLES) {
    const shared = hostOf(env[name]);
    if (!shared) continue;
    if (shared === host) return "shared-database";
    const sharedEndpoint = endpointOf(shared);
    if (sharedEndpoint && sharedEndpoint === endpoint) return "shared-database";
  }

  if (!facts.markers || facts.markers.length === 0) return "no-marker";
  if (!facts.markers.every((marker) => marker.branchName === DEMO_BRANCH_NAME)) return "wrong-branch";
  if (!endpoint || !facts.markers.some((marker) => marker.endpointHost === endpoint)) return "wrong-endpoint";
  return null;
}

/** The line that the seed prints for a refusal. */
export function refusalMessage(refusal: SeedRefusal): string {
  const reasons: Record<SeedRefusal, string> = {
    vercel: "this is a Vercel build or deployment",
    production: "NODE_ENV is production",
    "no-url": "DATABASE_URL of .env.local is not a database address",
    "shared-database": "DATABASE_URL is the UAT, preview or production database",
    "no-marker": "the database has no demo marker. Run npm run demo:db first",
    "wrong-branch": `the demo marker names a branch that is not ${DEMO_BRANCH_NAME}`,
    "wrong-endpoint": "the demo marker names another endpoint than DATABASE_URL",
  };
  return `refused: ${reasons[refusal]}`;
}

/** A Neon branch, as the API gives it. */
export type NeonBranch = {
  id: string;
  name: string;
  default?: boolean;
  primary?: boolean;
  protected?: boolean;
};

/**
 * Whether `npm run demo:db` may delete, write or mark this branch: the branch
 * `local`, and never a default, primary or protected branch.
 */
export function mayUseBranch(branch: NeonBranch): boolean {
  return branch.name === DEMO_BRANCH_NAME && !branch.default && !branch.primary && !branch.protected;
}
