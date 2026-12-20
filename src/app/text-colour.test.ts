import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/*
 * The client's text colours (JAM-641, signed off by the client, Jamie
 * 2026-12-01). Text is never green: `texte` (dark taupe) on white and pearl, white on taupe
 * and sage. An icon in the identity colour names `text-icone`. A section is
 * white, sage or striped, never pearl. The rules are in src/app/globals.css.
 */

const srcDir = fileURLToPath(new URL("../", import.meta.url));

/** Every .ts and .tsx file under src/, the tests excepted. */
function sourceFiles(): string[] {
  return readdirSync(srcDir, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
    .map((file) => join(srcDir, file));
}

function offenders(pattern: RegExp): string[] {
  return sourceFiles().flatMap((file) =>
    readFileSync(file, "utf8")
      .split("\n")
      .flatMap((line, i) => (pattern.test(line) ? [`${relative(srcDir, file)}:${i + 1}`] : [])),
  );
}

describe("text colour (JAM-641)", () => {
  it("no file paints text sage or confirmation green", () => {
    // The sage, hovered sage, confirmation green and primary text classes.
    expect(offenders(/(^|[^\w-])text-(sauge|vert-confirmation|primary)(?![\w-])/)).toEqual([]);
  });

  it("no vitrine section is pearl", () => {
    expect(offenders(/tone=\{?["'`]perle/)).toEqual([]);
  });
});
