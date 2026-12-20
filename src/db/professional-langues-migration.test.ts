import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * Spec (profil-langues): a professional lists the languages she speaks. The
 * column holds a list, empty by default, and a CHECK admits only the retained
 * values. Additive only: the migration rewrites and removes nothing, and skips
 * what a database already has (the preview database had it from earlier builds).
 */
const sql = readFileSync(
  fileURLToPath(new URL("../../drizzle/0048_professional-langues.sql", import.meta.url)),
  "utf8",
);

describe("migration 0048_professional-langues", () => {
  it("adds a list of languages, empty by default", () => {
    expect(sql).toContain(
      `ALTER TABLE "professional_profiles" ADD COLUMN IF NOT EXISTS "langues" text[] DEFAULT '{}' NOT NULL`,
    );
  });

  it("admits only the retained languages", () => {
    expect(sql).toContain(
      `CHECK ("professional_profiles"."langues" <@ ARRAY['Français', 'Néerlandais', 'Anglais', 'Allemand', 'Autre']::text[])`,
    );
  });

  it("never rewrites or removes a row or a column", () => {
    expect(sql).not.toMatch(/\bUPDATE\b/i);
    expect(sql).not.toMatch(/\bDROP\b/i);
    expect(sql).not.toMatch(/\bDELETE\b/i);
  });
});
