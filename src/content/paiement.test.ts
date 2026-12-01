import { describe, expect, it } from "vitest";

import { paiement } from "./paiement";

/**
 * Spec (frais-de-service, JAM-623, D-19, D-8): the family pays no service fee
 * since JAM-623. The words left serve a Checkout opened before it: they follow
 * the guide's rules (no exclamation mark, em dash or ellipsis, no insurance
 * wording), name no fee and no percentage, and no amount but the slot.
 */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

describe("paiement catalogue", () => {
  const all = strings(paiement.fr);

  it("has words to check", () => {
    expect(all.length).toBeGreaterThan(3);
  });

  it.each(all)("follows the guide's rules: %s", (text) => {
    expect(text).not.toMatch(/!|—|…|\.\.\./);
    expect(text.toLowerCase()).not.toMatch(/assurance|assuré|couverte/);
  });

  it.each(all)("names no service fee and no percentage (JAM-623): %s", (text) => {
    expect(text.toLowerCase()).not.toContain("frais de service");
    expect(text).not.toMatch(/\d\s*%/);
  });

  it("names no amount but the slot", () => {
    expect(all.filter((text) => text.includes("€"))).toEqual([paiement.fr.montant]);
    expect(paiement.fr.montant).toBe("{montant} €");
  });
});
