import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * Spec (JAM-630): the professional's registration fee has its own table. A
 * professional who sent her file before the fee existed is exempt (answer Q3,
 * Jamie, 2026-12-01): the migration gives every profile past `brouillon` one
 * `dispensee` row. It changes no existing table.
 */
const sql = readFileSync(fileURLToPath(new URL("../../drizzle/0041_registration-fee.sql", import.meta.url)), "utf8");

describe("migration 0041_registration-fee", () => {
  it("creates the fee's status type and table", () => {
    expect(sql).toContain(`CREATE TYPE "public"."registration_fee_status" AS ENUM('en_attente', 'payee', 'terminee', 'dispensee');`);
    expect(sql).toContain(`CREATE TABLE "registration_fees"`);
  });

  it("allows one open Checkout and one settled row per professional", () => {
    expect(sql).toContain(`CREATE UNIQUE INDEX "registration_fees_one_open_checkout"`);
    expect(sql).toContain(`WHERE "registration_fees"."status" = 'en_attente'`);
    expect(sql).toContain(`CREATE UNIQUE INDEX "registration_fees_one_settled"`);
    expect(sql).toContain(`WHERE "registration_fees"."status" IN ('payee', 'dispensee')`);
  });

  it("keeps the money record when the account goes: the user link is set null", () => {
    expect(sql).toContain(`REFERENCES "public"."users"("id") ON DELETE set null`);
  });

  it("exempts every professional whose file left the draft, and only them", () => {
    expect(sql).toContain(
      `INSERT INTO "registration_fees" ("user_id", "status") SELECT "user_id", 'dispensee' FROM "professional_profiles" WHERE "status" <> 'brouillon';`,
    );
  });

  it("changes no existing table", () => {
    // The foreign key's `ON DELETE` and `ON UPDATE` actions are not statements.
    const statements = sql.replace(/\bON (DELETE|UPDATE) (set null|no action|cascade|restrict)\b/gi, "");
    expect(statements).not.toMatch(/\b(UPDATE|DROP|DELETE|SET DATA TYPE)\b/);
    expect(sql).not.toMatch(/ALTER TABLE "(?!registration_fees")/);
  });
});
