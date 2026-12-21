import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { deName } from "@/lib/recherche/rules";

import { ProfessionalCard, TeaserCard } from "./professional-card";

/**
 * Spec (zone-rayon-lecture, question 1 of the pull request): a card lists her
 * chosen communes, then her radius in one line, so a family sees why she is
 * listed for a commune she did not choose. No line at 0 km.
 */

function render(reach: { zoneRadiusKm: number; zoneWholeBelgium: boolean }) {
  return renderToStaticMarkup(
    createElement(TeaserCard, {
      href: "/professionnelles/emma-3f0c9a52",
      firstName: "Emma",
      profession: "sage_femme",
      zone: ["Etterbeek"],
      reach,
      note: { note: null, gardes: 0 },
    }),
  );
}

describe("the radius on a card", () => {
  it("shows her chosen communes, then her radius", () => {
    const html = render({ zoneRadiusKm: 30, zoneWholeBelgium: false });
    expect(html).toContain("Se déplace à Etterbeek");
    expect(html).toContain("30 km autour de ses communes");
    expect(html.indexOf("Etterbeek")).toBeLessThan(html.indexOf("30 km"));
  });

  it("shows « Toute la Belgique »", () => {
    expect(render({ zoneRadiusKm: 0, zoneWholeBelgium: true })).toContain("Se déplace dans toute la Belgique");
  });

  it("shows no radius line at 0 km", () => {
    const html = render({ zoneRadiusKm: 0, zoneWholeBelgium: false });
    expect(html).not.toContain("autour de ses communes");
    expect(html).not.toContain("toute la Belgique");
  });
});

function card(firstName: string) {
  return renderToStaticMarkup(
    createElement(ProfessionalCard, {
      href: "/espace/famille/professionnelles/3f0c9a52",
      firstName,
      profession: "sage_femme",
      zone: ["Etterbeek"],
      reach: { zoneRadiusKm: 0, zoneWholeBelgium: false },
      note: { note: 4.5, gardes: 3 },
      photoId: null,
      nights: [],
    }),
  );
}

describe("the name of a card's link", () => {
  it("has no label of its own: the name is the card's content, with « Voir le profil complet »", () => {
    const html = card("Emma");
    expect(html).not.toContain("aria-label=\"Voir");
    expect(html).toMatch(/<a [^>]*href="[^"]*"[^>]*>/);
    expect(html).not.toMatch(/<a [^>]*aria-label/);
    expect(html).toContain("Voir le profil complet d&#x27;Emma");
    expect(html).toContain("Sage-femme");
    expect(html).toContain("Etterbeek");
    expect(html).toContain("4,5");
  });

  it("says « d'Emma » and capitalises the first name", () => {
    expect(card("emma")).toContain("Voir le profil complet d&#x27;Emma");
    expect(card("Julie")).toContain("Voir le profil complet de Julie");
  });

  it("names the teaser card from « Voir son profil »", () => {
    const html = renderToStaticMarkup(
      createElement(TeaserCard, {
        href: "/professionnelles/emma",
        firstName: "emma",
        profession: "sage_femme",
        zone: [],
        reach: { zoneRadiusKm: 0, zoneWholeBelgium: false },
        note: { note: null, gardes: 0 },
      }),
    );
    expect(html).toContain("Voir son profil, Emma");
    // The link is named by that label alone, not by the whole card.
    expect(html).toContain('aria-label="Voir son profil, Emma"');
  });
});

describe("the elision before a first name", () => {
  it("elides before a vowel, an accented vowel or an h", () => {
    expect(deName("Emma")).toBe("d'Emma");
    expect(deName("Éloïse")).toBe("d'Éloïse");
    expect(deName("Hélène")).toBe("d'Hélène");
    expect(deName("océane")).toBe("d'Océane");
  });

  it("keeps « de » before a consonant", () => {
    expect(deName("Julie")).toBe("de Julie");
    expect(deName("julie")).toBe("de Julie");
  });
});
