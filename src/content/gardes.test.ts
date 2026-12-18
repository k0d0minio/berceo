import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { cancellationReasonEnum } from "@/db/schema";
import { CANCELLATION_REASONS } from "@/lib/gardes/rules";

import { emails } from "./emails";
import { gardes } from "./gardes";

/**
 * Spec (cycle-de-garde-et-annulation, D-19, D-8, D-2, D-24): every new word of
 * the garde's life lives in the catalogue, follows the guide's rules (no
 * exclamation mark, em dash or ellipsis, no insurance wording), names no price,
 * no service fee and no credit (JAM-623), and, being ours, waits for Surya:
 * each entry carries `@relecture`.
 */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

const garde = [
  ...strings(gardes.fr),
  emails.fr.cadre,
  ...strings(emails.fr.annulationParFamille),
  ...strings(emails.fr.annulationParProfessionnelle),
  ...strings(emails.fr.absence),
  ...strings(emails.fr.rappelFamille),
  ...strings(emails.fr.rappelProfessionnelle),
];

describe("the garde's catalogue", () => {
  it("has words to check", () => {
    expect(garde.length).toBeGreaterThan(40);
  });

  it.each(garde)("follows the guide's rules: %s", (text) => {
    expect(text).not.toMatch(/!|—|…|\.\.\./);
    expect(text.toLowerCase()).not.toMatch(/assurance|assuré|couverte/);
  });

  it("names no price, no service fee and no credit (JAM-623)", () => {
    for (const text of garde) {
      expect(text).not.toMatch(/€|\d\s?%/);
      expect(text.toLowerCase()).not.toMatch(/frais|crédit/);
    }
  });

  it("names every reason of a cancellation, and each side's list (annulations-delai-et-motif)", () => {
    for (const reason of cancellationReasonEnum.enumValues) expect(gardes.fr.motifs[reason]).toBeTruthy();
    const listed = new Set([...CANCELLATION_REASONS.famille, ...CANCELLATION_REASONS.professionnelle]);
    expect([...listed].sort()).toEqual([...cancellationReasonEnum.enumValues].sort());
  });

  it("names the four states of D-17", () => {
    expect(Object.values(gardes.fr.etats)).toEqual(["À venir", "En cours", "Terminée", "Annulée", "Litige"]);
  });

  it("marks every entry of the new surface for Surya's review", () => {
    const source = readFileSync(fileURLToPath(new URL("./gardes.ts", import.meta.url)), "utf8");
    const entries = source.match(/^\s+\w+:\s*("|$)/gm) ?? [];
    const tags = source.match(/@relecture Surya/g) ?? [];
    expect(entries.length).toBeGreaterThan(20);
    expect(tags.length).toBeGreaterThanOrEqual(entries.length);
  });

  it("words the cancel button as a reservation", () => {
    expect(gardes.fr.annulation.bouton).toBe("Annuler la réservation");
  });
});
