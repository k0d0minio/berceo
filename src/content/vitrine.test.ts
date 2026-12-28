import { describe, expect, it } from "vitest";

import { PLAN_MONTHS, POPULAR_PLAN } from "@/lib/abonnements/rules";

import { abonnements } from "./abonnements";
import { accueil } from "./accueil";
import { carteCadeau } from "./carte-cadeau";
import { charte } from "./charte";
import { comptes } from "./comptes";
import { commentCaMarche } from "./comment-ca-marche";
import { common } from "./common";
import { consultationSommeil } from "./consultation-sommeil";
import { contact } from "./contact";
import { faq } from "./faq";
import { legal } from "./legal";
import { words } from "./locale";
import { partenaires } from "./partenaires";
import { photos } from "./photos";
import { quiSommesNous } from "./qui-sommes-nous";
import { tarifs } from "./tarifs";

/*
 * The vitrine's writing rules, asserted over the catalogue's values (never its
 * comments), from the spec's acceptance criteria: Surya's punctuation rules
 * (D-19), no insurance (D-8), no Facebook group (D-23), no amount but the
 * four subscriptions, the one-night plan at 14,75 € (feedback round 2, JAM-304:
 * the client's request wins over the rule, Jamie, 2026-11-18), the 130 € floor
 * (feedback round 1, which supersedes D-3 and D-4), no service fee and no
 * percentage (JAM-623, Jamie, 2026-12-01), and the guide's title and meta
 * lengths.
 */

const surfaces = {
  abonnements: words(abonnements),
  accueil: words(accueil),
  charte: words(charte),
  commentCaMarche: words(commentCaMarche),
  common: words(common),
  consultationSommeil: words(consultationSommeil),
  contact: words(contact),
  faq: words(faq),
  legal: words(legal),
  partenaires: words(partenaires),
  photos: words(photos),
  quiSommesNous: words(quiSommesNous),
  tarifs: words(tarifs),
};

const comptesWords = words(comptes);

/** Every string in a surface, with the path it sits at. */
function strings(value: unknown, path: string): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (Array.isArray(value))
    return value.flatMap((item, i) => strings(item, `${path}[${i}]`));
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([key, item]) =>
      strings(item, `${path}.${key}`),
    );
  return [];
}

const all = Object.entries(surfaces).flatMap(([name, surface]) =>
  strings(surface, name),
);

/* URLs are not prose: the rules apply to what a visitor reads. */
const prose = all.filter(([path]) => !/\.(href|src)$/.test(path));

/*
 * Whole words only, so "rassurant" and "rassurée" pass. Built with the RegExp
 * constructor because the Unicode property escapes and look-behinds postdate
 * the ES2017 target tsc checks literals against.
 */
const word = (pattern: string, flags = "iu") =>
  new RegExp(`(?<!\\p{L})(?:${pattern})(?!\\p{L})`, flags);

const banned: [string, RegExp, string[]][] = [
  ["exclamation mark", /!/, []],
  ["ellipsis", /…|\.\.\./, []],
  ["em dash", /—/, []],
  ["insurance (D-8)", word("assurances?|assuré(?:e|es|s)?"), []],
  ["service fee (JAM-623)", word("frais de service"), []],
  ["coverage (D-8)", word("couvert(?:e|es|s)?"), []],
  /* The footer's link to Berceo's Facebook page is not a group (JAM-643, Q1: Jamie, 2026-12-03). */
  ["Facebook group (D-23)", word("facebook"), ["common.footer.social.facebook"]],
];

describe("the vitrine's catalogue", () => {
  it("has prose to check", () => {
    expect(prose.length).toBeGreaterThan(50);
  });

  for (const [rule, pattern, allowed] of banned) {
    it(`contains no ${rule}`, () => {
      const offenders = prose.filter(
        ([path, text]) => !allowed.includes(path) && pattern.test(text),
      );
      expect(offenders).toEqual([]);
    });
  }

  it("drops the intro the founders struck out (feedback round 1)", () => {
    const offenders = prose.filter(([, text]) =>
      /Trois étapes de chaque côté/i.test(text),
    );
    expect(offenders).toEqual([]);
  });

  it("names no amount in euros but the four subscriptions, the one-night plan and 130 € (feedback rounds 1 and 2)", () => {
    const amounts = prose.flatMap(([path, text]) =>
      [...text.matchAll(/(\d[\d  .,]*)\s*€/g)].map(
        (match) => [path, match[1].replace(/[\s  ]/g, "")] as const,
      ),
    );
    expect(amounts.length).toBeGreaterThan(0);
    expect(
      amounts.filter(
        ([, amount]) =>
          !["24,90", "59,90", "94,90", "159,90", "14,75", "130", "14,90"].includes(amount),
      ),
    ).toEqual([]);
  });

  it("names no percentage (JAM-623)", () => {
    expect(prose.filter(([, text]) => /\d\s*%/.test(text))).toEqual([]);
  });

  it("never breaks a line between a number and its € or % (JAM-461)", () => {
    // A breaking space is any white space but the no-break U+00A0 and U+202F.
    const breaking = /\d[^\S  ]+[€%]/;
    expect(prose.filter(([, text]) => breaking.test(text))).toEqual([]);
    expect(
      [...surfaces.abonnements.plans, surfaces.abonnements.uneNuit].map(
        ({ prix }) => prix,
      ),
    ).toEqual(
      ["24,90", "59,90", "94,90", "159,90", "14,75"].map((n) => `${n} €`),
    );
  });

  it("never says there is no subscription (feedback round 1)", () => {
    const offenders = prose.filter(([, text]) =>
      /(?:sans|aucun|pas d['’])\s*abonnements?/i.test(text),
    );
    expect(offenders).toEqual([]);
  });
});

describe("the subscriptions on « Tarifs »", () => {
  it("lists the four plans of the devis, in its order", () => {
    expect(surfaces.abonnements.plans).toEqual([
      { name: "Découverte", duree: "1 mois", prix: "24,90 €" },
      { name: "Parenthèse", duree: "3 mois", prix: "59,90 €" },
      { name: "Sérénité", duree: "6 mois", prix: "94,90 €" },
      { name: "Premium", duree: "12 mois", prix: "159,90 €" },
    ]);
  });

  it("marks the 3-month plan « Le plus populaire » (JAM-627)", () => {
    expect(surfaces.abonnements.populaire).toBe("Le plus populaire");
    expect(PLAN_MONTHS[POPULAR_PLAN]).toBe(3);
  });

  it("names the one-night plan at 14,75 € (feedback round 2, JAM-304)", () => {
    expect(surfaces.abonnements.uneNuit.prix).toBe("14,75 €");
    expect(surfaces.tarifs.abonnements.paragraphs.join(" ")).toContain("14,75 €");
  });

  it("sets the night rate from 130 € and names no ceiling", () => {
    const [rate] = surfaces.tarifs.tarif.paragraphs;
    expect(rate).toContain("à partir de 130 €");
    expect(rate).not.toMatch(/\bentre\b|maximum|jusqu/i);
  });
});

describe("the vitrine's titles and meta descriptions", () => {
  const metas = [
    surfaces.accueil.meta,
    surfaces.commentCaMarche.familles.meta,
    surfaces.commentCaMarche.professionnelles.meta,
    surfaces.tarifs.meta,
    surfaces.faq.meta,
    surfaces.quiSommesNous.meta,
    surfaces.contact.meta,
    surfaces.partenaires.meta,
    surfaces.consultationSommeil.meta,
    surfaces.charte.meta,
    surfaces.legal.conditionsGenerales.meta,
    surfaces.legal.confidentialite.meta,
    comptesWords.meta.inscriptionFamille,
    comptesWords.meta.inscriptionProfessionnelle,
  ];
  const length = (text: string) => [...text].length;

  it.each(metas.map((meta) => [meta.title, meta.description]))(
    "%s is 50 to 60 characters, its description 140 to 160",
    (title, description) => {
      expect(length(title)).toBeGreaterThanOrEqual(50);
      expect(length(title)).toBeLessThanOrEqual(60);
      expect(length(description)).toBeGreaterThanOrEqual(140);
      expect(length(description)).toBeLessThanOrEqual(160);
    },
  );

  it("never repeats a title or a description", () => {
    const titles = metas.map((meta) => meta.title);
    const descriptions = metas.map((meta) => meta.description);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });
});

describe("the FAQ's links", () => {
  it("each names a page of the URL map", () => {
    const pages = Object.keys(surfaces.common.pages);
    const linked = surfaces.faq.groups.flatMap((group) =>
      group.items.flatMap((item) => ("link" in item ? [item.link.page] : [])),
    );
    expect(linked.length).toBeGreaterThan(0);
    expect(linked.filter((page) => !pages.includes(page))).toEqual([]);
  });
});

describe("the FAQ's limits", () => {
  it("says the emergency number and the limit of the verification", () => {
    const answers = surfaces.faq.groups
      .flatMap((group) => group.items.map((item) => item.answer))
      .join("\n");
    expect(answers).toContain("112");
    expect(answers).toContain("ne peut garantir l'authenticité absolue");
  });
});

describe("« Qui sommes-nous »", () => {
  it("holds at most 3000 characters of text", () => {
    const { title, sections } = quiSommesNous.fr;
    const text = [
      title,
      ...sections.flatMap((section) => [
        section.title,
        ...section.paragraphs,
        ...section.values.flatMap((value) => [value.name, value.text]),
      ]),
    ].join("");
    expect(text.length).toBeLessThanOrEqual(3000);
  });
});

describe("the public, sign-up and sign-in pages' texts", () => {
  /* The FAQ's questions and the confirmation dialogs' stay (JAM-1074). */
  const public_ = [
    ...strings(words(accueil), "accueil"),
    ...strings(words(carteCadeau), "carteCadeau"),
    ...strings(words(commentCaMarche), "commentCaMarche"),
    ...strings(words(common), "common"),
    ...strings(words(consultationSommeil), "consultationSommeil"),
    ...strings(words(contact), "contact"),
    ...strings(words(partenaires), "partenaires"),
    ...strings(words(quiSommesNous), "quiSommesNous"),
    ...strings(words(tarifs), "tarifs"),
    ...strings(words(abonnements).inscription, "abonnements.inscription"),
    ...strings(comptesWords, "comptes"),
  ].filter(([path, text]) => !/\.(href|src)$/.test(path) && !/^Souhaitez-vous vraiment/.test(text));

  it("holds no question", () => {
    expect(public_.length).toBeGreaterThan(50);
    expect(public_.filter(([, text]) => text.includes("?"))).toEqual([]);
  });
});
