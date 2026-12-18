import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * Spec (answers-2026-12-18): the declaration enum gains the status on her
 * honour and the mise en relation, a status enum is created, and the profile
 * gets a nullable status column. The migration only adds: the declarations
 * accepted under `feedback-2026-10-23` stay as they are, and a professional
 * with that version accepts the new set at her next visit. It writes no row,
 * since Postgres refuses a new enum value in the transaction that adds it.
 */
const sql = readFileSync(
  fileURLToPath(new URL("../../drizzle/0044_professional-status.sql", import.meta.url)),
  "utf8",
);

describe("migration 0044_professional-status", () => {
  it("adds the status on her honour and the mise en relation to the declarations", () => {
    expect(sql).toContain(`ALTER TYPE "public"."declaration" ADD VALUE 'statut_honneur'`);
    expect(sql).toContain(`ALTER TYPE "public"."declaration" ADD VALUE 'mise_en_relation'`);
  });

  it("creates the status enum with its four values", () => {
    expect(sql).toContain(
      `CREATE TYPE "public"."professional_status" AS ENUM('independante', 'independante_complementaire', 'etudiante', 'autre')`,
    );
  });

  it("adds a nullable status column to professional_profiles", () => {
    expect(sql).toContain(`ALTER TABLE "professional_profiles" ADD COLUMN "status_professionnel" "professional_status";`);
    expect(sql).not.toMatch(/NOT NULL|DEFAULT/i);
  });

  it("only adds", () => {
    expect(sql).not.toMatch(/\b(UPDATE|DROP|DELETE|RENAME|INSERT)\b/i);
  });
});
