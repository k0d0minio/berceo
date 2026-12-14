import { describe, expect, it } from "vitest";

import { spaceFooterLinks } from "./footer-links";

describe("spaceFooterLinks (JAM-811)", () => {
  it("gives a family FAQ, Contact, then the in-space legal pages", () => {
    expect(spaceFooterLinks("parent", true)).toEqual([
      { label: "FAQ", href: "/faq" },
      { label: "Contact", href: "/contact" },
      { label: "CGU", href: "/espace/famille/conditions-generales" },
      { label: "Politique de confidentialité", href: "/espace/famille/confidentialite" },
    ]);
  });

  it("gives a professional the same, with her own legal pages", () => {
    expect(spaceFooterLinks("professionnel", true)).toEqual([
      { label: "FAQ", href: "/faq" },
      { label: "Contact", href: "/contact" },
      { label: "CGU", href: "/espace/professionnelle/conditions-generales" },
      { label: "Politique de confidentialité", href: "/espace/professionnelle/confidentialite" },
    ]);
  });

  it("leaves Contact out when contact is not enabled", () => {
    for (const role of ["parent", "professionnel"] as const) {
      expect(spaceFooterLinks(role, false).map((l) => l.label)).toEqual([
        "FAQ",
        "CGU",
        "Politique de confidentialité",
      ]);
    }
  });

  it("never gives a sign-up link", () => {
    for (const role of ["parent", "professionnel"] as const) {
      for (const contact of [true, false]) {
        expect(spaceFooterLinks(role, contact).some((l) => l.href.includes("inscription"))).toBe(false);
      }
    }
  });
});
