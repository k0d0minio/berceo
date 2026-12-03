import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { DEMO_KEY_PREFIX, demoFileStream, demoFilesServed, tonesFrom } from "./files";

/** Whether a storage key is a demo key (JAM-462). */
export function isDemoKey(key: string): boolean {
  return key.startsWith(DEMO_KEY_PREFIX);
}

/**
 * The stream of a demo file on a local server, or null: on Vercel, for a key
 * that is not a demo file, or when the charter's tokens cannot be read. The
 * tones come from `src/app/globals.css`, read from the working folder of the
 * local server.
 */
export async function localDemoFile(key: string): Promise<ReadableStream<Uint8Array> | null> {
  if (!demoFilesServed(process.env)) return null;
  let css: string;
  try {
    css = await readFile(join(process.cwd(), "src/app/globals.css"), "utf8");
  } catch {
    return null;
  }
  const tones = tonesFrom(css);
  return tones ? demoFileStream(key, tones) : null;
}
