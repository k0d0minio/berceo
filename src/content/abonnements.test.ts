import { describe, expect, it } from "vitest";

import { abonnements } from "./abonnements";

/**
 * Spec (JAM-953): every word of `abonnements.requis` is in the catalogue,
 * not empty, and follows the guide's rules (no exclamation mark, ellipsis or em dash).
 */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

const all = strings(abonnements.fr.requis);

describe("abonnements.requis", () => {
  it("has the eight actions", () => {
    expect(Object.keys(abonnements.fr.requis.actions)).toHaveLength(8);
  });

  it.each(all)("is not empty and follows the guide's rules: %s", (text) => {
    expect(text.trim()).not.toBe("");
    expect(text).not.toMatch(/!|…|—/);
  });
});
