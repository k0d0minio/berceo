import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

/*
 * The demo seed and the demo database command call no live service but the
 * branch `local` (JAM-462): no Stripe, no Resend, no e-mail code of the app.
 * Their only `fetch` calls go to the Neon API and to the branch's own Neon
 * Auth. This test reads their source.
 */

const root = fileURLToPath(new URL("../../../", import.meta.url));

function sources(folder: string): { file: string; text: string }[] {
  return readdirSync(join(root, folder))
    .filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts"))
    .map((name) => ({ file: `${folder}/${name}`, text: readFileSync(join(root, folder, name), "utf8") }));
}

const files = [...sources("scripts/demo"), ...sources("src/lib/demo")];

describe("the local demo calls no live service (JAM-462)", () => {
  it("reads the files", () => {
    expect(files.map((f) => f.file)).toEqual(
      expect.arrayContaining(["scripts/demo/db.ts", "scripts/demo/seed.ts", "scripts/demo/data.ts"]),
    );
  });

  it("imports no Stripe, no Resend and no e-mail or payment code", () => {
    const forbidden = /from\s+["'](stripe|resend|@\/lib\/email[^"']*|@\/lib\/paiements[^"']*|@\/lib\/abonnements[^"']*|@\/lib\/frais-inscription[^"']*|[./]*src\/lib\/(email|paiements|abonnements|frais-inscription)[^"']*)["']/;
    for (const { file, text } of files) expect(forbidden.test(text), file).toBe(false);
  });

  it("fetches only the Neon API and the branch's own Neon Auth", () => {
    for (const { file, text } of files) {
      const calls = [...text.matchAll(/fetch\(\s*([^,)]+)/g)].map((match) => match[1].trim());
      for (const target of calls) {
        expect(["`${API}${path}`", "`${base}/sign-up/email`"], `${file}: fetch(${target})`).toContain(target);
      }
    }
    expect(files.find((f) => f.file === "scripts/demo/db.ts")!.text).toContain('const API = "https://console.neon.tech/api/v2"');
    expect(files.find((f) => f.file === "scripts/demo/seed.ts")!.text).toContain("process.env.NEON_AUTH_BASE_URL");
  });
});
