import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/** Spec (JAM-941): the migration only adds the reminder count and the date of the last one. */
const sql = readFileSync(fileURLToPath(new URL("../../drizzle/0044_signup-reminders.sql", import.meta.url)), "utf8");

describe("migration 0044_signup-reminders", () => {
  it("adds the count, 0 by default, and the date of the last send, nullable", () => {
    expect(sql).toContain(`ALTER TABLE "professional_profiles" ADD COLUMN "relance_count" integer DEFAULT 0 NOT NULL;`);
    expect(sql).toContain(`ALTER TABLE "professional_profiles" ADD COLUMN "relance_sent_at" timestamp with time zone;`);
  });

  it("changes nothing else: no UPDATE, DROP or DELETE", () => {
    expect(sql).not.toMatch(/\b(UPDATE|DROP|DELETE)\b/i);
    expect(sql).not.toMatch(/ALTER TABLE "(?!professional_profiles")/);
  });
});
