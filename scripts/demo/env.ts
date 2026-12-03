/**
 * `.env.local` for the local demo (JAM-462). `npm run demo:db` writes the
 * addresses of the Neon branch `local` into it: `DATABASE_URL`,
 * `DATABASE_URL_UNPOOLED` and `NEON_AUTH_BASE_URL`. It keeps every other line.
 * Before its first change it copies the file to `.env.local.before-demo`, so
 * the operator can go back. Both files are ignored by git (`.env*`). No value
 * is ever printed.
 */
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";

import { config, parse } from "dotenv";

export const LOCAL_ENV_FILE = ".env.local";
export const BACKUP_ENV_FILE = ".env.local.before-demo";

/** The keys of `.env.local` that `demo:db` writes. */
export const DEMO_KEYS = ["DATABASE_URL", "DATABASE_URL_UNPOOLED", "NEON_AUTH_BASE_URL"] as const;
export type DemoKey = (typeof DEMO_KEYS)[number];

/** Writes the demo keys into `.env.local` and keeps the other lines. */
export function writeLocalEnv(values: Record<DemoKey, string>): void {
  const before = existsSync(LOCAL_ENV_FILE) ? readFileSync(LOCAL_ENV_FILE, "utf8") : "";
  if (before && !existsSync(BACKUP_ENV_FILE)) {
    copyFileSync(LOCAL_ENV_FILE, BACKUP_ENV_FILE);
    console.log(`[demo] copied ${LOCAL_ENV_FILE} to ${BACKUP_ENV_FILE}`);
  }
  const written = new Set<string>();
  const lines = before
    .split("\n")
    .map((line) => {
      const key = /^\s*(?:export\s+)?([A-Z0-9_]+)\s*=/.exec(line)?.[1];
      if (!key || !(DEMO_KEYS as readonly string[]).includes(key)) return line;
      written.add(key);
      return `${key}=${JSON.stringify(values[key as DemoKey])}`;
    })
    .filter((line, index, all) => !(index === all.length - 1 && line === ""));
  for (const key of DEMO_KEYS) {
    if (!written.has(key)) lines.push(`${key}=${JSON.stringify(values[key])}`);
  }
  writeFileSync(LOCAL_ENV_FILE, `${lines.join("\n")}\n`, { mode: 0o600 });
}

/**
 * Loads `.env.local` into the process. The file wins over the shell for the
 * demo keys, so a database address in the shell never reaches the seed.
 */
export function loadLocalEnv(): boolean {
  if (!existsSync(LOCAL_ENV_FILE)) return false;
  for (const key of DEMO_KEYS) delete process.env[key];
  config({ path: LOCAL_ENV_FILE, override: true, quiet: true });
  return true;
}

/** The values of `.env.local`, without loading them. */
export function readLocalEnv(): Record<string, string> {
  return existsSync(LOCAL_ENV_FILE) ? parse(readFileSync(LOCAL_ENV_FILE)) : {};
}

export function fail(message: string): never {
  console.error(`[demo] ${message}`);
  process.exit(1);
}
