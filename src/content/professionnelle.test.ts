import { describe, expect, it } from "vitest";

import { DECLARATIONS, DECLARATIONS_VERSION, PROFESSIONS, ZONE_CHOICES } from "@/lib/professionnelle/rules";
import { declarationText } from "@/lib/professionnelle/wording";

import { admin } from "./admin";
import { charte } from "./charte";
import { professionnelle } from "./professionnelle";

/**
 * Spec (D-19, D-8, D-7): every word of the onboarding, the file page and the
 * students switch lives in the catalogue; none uses an exclamation mark, an
 * em dash, an ellipsis or insurance wording; students are never called
 * "diplômées"; the guide's lines stay verbatim.
 */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

describe.each([
  ["professionnelle", professionnelle.fr],
  ["admin", admin.fr],
  ["charte", charte.fr],
])("%s catalogue", (_name, surface) => {
  const all = strings(surface);

  it("has words to check", () => {
    expect(all.length).toBeGreaterThan(5);
  });

  it.each(all)("follows the guide's rules: %s", (text) => {
    expect(text).not.toMatch(/!|—|…|\.\.\./);
    expect(text.toLowerCase()).not.toContain("assurance");
    expect(text.toLowerCase()).not.toMatch(/assur(é|e)e?s? par berceo|couverte/);
    expect(text.toLowerCase()).not.toContain("diplômées");
  });
});

describe("the guide's lines, verbatim", () => {
  const t = professionnelle.fr;

  it("keeps the four step titles", () => {
    expect(t.etapes.titres).toEqual({
      compte: "Créez votre compte",
      profil: "Complétez votre profil",
      justificatifs: "Déposez vos justificatifs",
      declarations: "Validez vos déclarations",
    });
  });

  it("keeps the profile's field labels", () => {
    expect(t.champs.profession).toBe("Ma profession");
    expect(t.champs.zone).toBe("Ma zone d'intervention");
    expect(t.champs.tarif).toBe("Mon tarif de nuit");
    expect(t.champs.bio).toBe("Quelques mots sur moi");
  });

  it("names the trainings with the founders' word, and asks for no experience (onboarding-retour-1)", () => {
    expect(t.champs.formations).toBe("Formations complémentaires");
    expect(t.champs).not.toHaveProperty("specialisations");
    expect(t.champs).not.toHaveProperty("experience");
    expect(t).not.toHaveProperty("experiences");
    expect(t).not.toHaveProperty("specialisations");
  });

  it("keeps the message after submission and its 24-working-hour promise", () => {
    expect(t.messages.envoye).toBe(
      "Votre dossier est bien reçu. Nous le vérifierons dans les 24 heures ouvrables. Vous recevrez un e-mail dès que votre profil sera activé.",
    );
  });
});

describe("the catalogue covers every key the rules use", () => {
  const t = professionnelle.fr;

  it("names every profession and declaration", () => {
    expect(Object.keys(t.professions).sort()).toEqual([...PROFESSIONS].sort());
    expect(Object.keys(t.justificatifs.documents).sort()).toEqual([...PROFESSIONS].sort());
    expect(Object.keys(t.declarations.textes).sort()).toEqual([...DECLARATIONS].sort());
  });

  it("names each student year (D-7, onboarding-retour-1)", () => {
    expect(t.professions.etudiante_sage_femme_3e).toBe("Étudiante sage-femme, 3e année");
    expect(t.professions.etudiante_sage_femme_4e).toBe("Étudiante sage-femme, 4e année");
  });

  it("marks the INAMI field as optional", () => {
    expect(t.champs.inami).toBe("Mon numéro INAMI (facultatif)");
  });

  it("names the seven radius choices, from her communes only to the whole country (profil-zone-rayon-saisie)", () => {
    expect(Object.keys(t.rayons).sort()).toEqual([...ZONE_CHOICES].sort());
    expect(t.rayons["0"]).toBe("Uniquement mes communes");
    expect(t.rayons["50"]).toBe("50 km");
    expect(t.rayons.belgique).toBe("Toute la Belgique");
    expect(t.aides.rayon).toBe("La distance se mesure à vol d'oiseau, du centre de chaque commune.");
  });
});

describe("the declarations and the charter, in the founders' words (onboarding-retour-1)", () => {
  const t = professionnelle.fr.declarations;

  it("keeps the two sentences of the founders", () => {
    expect(t.textes.casier_judiciaire).toBe(
      "Je déclare et certifie que mon extrait de casier judiciaire destiné aux activités avec des mineurs est vierge.",
    );
    expect(t.textes.changement_de_situation).toBe(
      "Je m'engage à avertir directement Berceo de tout changement de ma situation qui m'empêcherait de travailler sur la plateforme.",
    );
    expect(t.textes.charte).toBe(
      "J'ai lu et compris la Charte des professionnelles Berceo et je m'engage à la respecter.",
    );
  });

  it("holds the charter's introduction, its 17 sections and « L'engagement Berceo »", () => {
    const c = charte.fr;
    expect(c.title).toBe("Charte des professionnelles Berceo");
    expect(c.intro.title).toBe("Notre engagement");
    expect(c.sections).toHaveLength(17);
    expect(c.sections[0].title).toBe("Une présence professionnelle et bienveillante");
    expect(c.sections[16].title).toBe("Respect de la charte");
    expect(c.engagement.title).toBe("L'engagement Berceo");
    expect(c.engagement.valeurs.map((v) => v.name)).toEqual(["Compétence", "Confiance", "Douceur"]);
  });

  it("keeps the three sentences of the founders of answers-2026-12-18 and the four status labels", () => {
    expect(t.textes.statut_honneur).toBe(
      "Je déclare exercer mon activité conformément à la législation applicable et être seule responsable du respect de mes obligations légales, fiscales et sociales.",
    );
    expect(t.textes.mise_en_relation).toBe(
      "Je reconnais que Berceo est une plateforme de mise en relation et que je reste seule responsable de l'exécution des gardes que j'accepte, dans le respect de mes compétences professionnelles et de la réglementation applicable.",
    );
    expect(t.textes.documents_authentiques).toBe(
      "Je certifie que les informations et les documents transmis sont exacts, authentiques, complets et m'appartiennent.",
    );
    expect(professionnelle.fr.statuts).toEqual({
      independante: "Indépendante",
      independante_complementaire: "Indépendante complémentaire",
      etudiante: "Étudiante",
      autre: "Autre",
    });
    expect(professionnelle.fr.champs.statut).toBe("Mon statut");
  });

  it("never mentions students in the charter", () => {
    expect(strings(charte.fr).filter((s) => /étudiant/i.test(s))).toEqual([]);
  });

  it("reads each acceptance in the words of its version", () => {
    expect(declarationText("casier_judiciaire", "cdc-2026-08-02")).toBe(
      "Je déclare que mon extrait de casier judiciaire destiné aux activités avec des mineurs est vierge.",
    );
    expect(declarationText("documents_authentiques", "feedback-2026-10-23")).toBe(
      "Je certifie que les documents transmis sont authentiques, complets et m'appartiennent.",
    );
    expect(declarationText("documents_authentiques", DECLARATIONS_VERSION)).toBe(t.textes.documents_authentiques);
    expect(declarationText("casier_judiciaire", DECLARATIONS_VERSION)).toBe(t.textes.casier_judiciaire);
    // A sentence that did not change reads the same under both versions.
    expect(declarationText("verifications", "cdc-2026-08-02")).toBe(t.textes.verifications);
  });
});

describe("the registration fee (JAM-630)", () => {
  const t = professionnelle.fr.frais;
  const prose = [...t.texte, t.montant, t.valideAPayer, ...Object.values(t.retours)].join(" ");

  it("names 14,90 € and no other amount, with a no-break space (JAM-461)", () => {
    const amounts = [...prose.matchAll(/(\d[\d\u00a0\u202f.,]*)\s*€/g)].map((m) => m[1].replace(/[\s\u00a0\u202f]/g, ""));
    expect(amounts.length).toBeGreaterThan(0);
    expect(amounts.filter((amount) => amount !== "14,90")).toEqual([]);
    expect(prose).not.toMatch(/\d[^\S\u00a0\u202f]+€/);
  });

  it("keeps the client's text, the exclamation mark replaced (answer Q4, Jamie, 2026-12-01)", () => {
    expect(t.texte[0]).toBe("Rejoignez l'aventure Berceo dès ses débuts. 🌙");
    expect(t.texte.at(-1)).toBe("Merci de contribuer, avec nous, à faire grandir Berceo. 🤍");
    expect(t.texte).toHaveLength(8);
  });

  it("shows a placeholder for the updated professional terms until their text arrives", () => {
    expect(t.conditions).toMatch(/texte à venir/);
  });
});
