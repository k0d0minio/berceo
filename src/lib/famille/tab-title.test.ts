import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { legal } from "@/content/legal";
import { words } from "@/content/locale";

import { familyTab } from "./tab-title";

/**
 * Spec (the UX audit of 16/12, F12): the tab title of every page of the
 * family space follows one pattern, « <page> | Berceo ».
 */
const FAMILY_DIR = join(process.cwd(), "src/app/(portail)/espace/famille");

function pages(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return pages(path);
    return name === "page.tsx" ? [path] : [];
  });
}

describe("the family space's tab titles", () => {
  it("writes the page, a bar, then the brand", () => {
    expect(familyTab("Mes demandes")).toBe("Mes demandes | Berceo");
  });

  it("is used by every page that sets a title of its own", () => {
    const own = pages(FAMILY_DIR).filter((path) => /export const metadata: Metadata/.test(readFileSync(path, "utf8")));
    expect(own.length).toBeGreaterThan(10);
    const bare = own.filter((path) => !/export const metadata: Metadata = \{\n {2}title: familyTab\(/.test(readFileSync(path, "utf8")));
    expect(bare).toEqual([]);
  });

  it("holds for the legal pages the space shares", () => {
    const t = words(legal);
    for (const page of ["conditionsGenerales", "confidentialite"] as const) {
      expect(t[page].meta.title).toMatch(/ \| Berceo$/);
    }
  });
});
