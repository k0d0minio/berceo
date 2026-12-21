import { describe, expect, it } from "vitest";

import {
  DECLARATIONS,
  DECLARATIONS_VERSION,
  FORMATIONS_MAX,
  PROFESSIONS,
  REQUIREMENTS,
  STUDENTS,
  areDocumentsComplete,
  canOpenStep,
  canReadFile,
  canResend,
  canSubmit,
  changeNeedsReview,
  checkProfile,
  checkUpload,
  firstIncompleteStep,
  isInDeclarationsGrace,
  isStudent,
  missingDocuments,
  missingProfile,
  needsNewDeclarations,
  normalizeInami,
  parseExtraHourRate,
  parseRate,
  parseZoneChoice,
  recordAnswer,
  recordOutcome,
  reopenedStatus,
  replacesPhotos,
  uploadMatches,
  zoneChoice,
  ZONE_CHOICES,
  type FileState,
  type ProfileInput,
} from "./rules";

/*
 * Written from the spec's acceptance criteria (onboarding-professionnelle),
 * not from the implementation.
 */

const known = new Set(["21009", "11002", "62063"]);
const context = {
  studentsAdmitted: false,
  currentProfession: null,
  isKnownCommune: (nis: string) => known.has(nis),
};

const blank: ProfileInput = {
  profession: "",
  formations: "",
  langues: [],
  communes: [],
  rayon: "",
  tarif: "",
  tarifHeure: "",
  bio: "",
};

const complete: FileState = {
  status: "brouillon",
  draft: {
    profession: "sage_femme",
    formationsComplementaires: null,
    langues: [],
    communes: ["21009"],
    zone: { radiusKm: 0, wholeBelgium: false },
    nightRateEur: 150,
    extraHourRateEur: 15,
    bio: "Sage-femme en maternité depuis trois ans.",
  },
  inamiNumber: "12345678901",
  professionalStatus: "independante",
  files: { photo: 1, diplome: 1 },
};

const bytes = (...b: number[]) => Uint8Array.from([...b, ...new Array(16).fill(0)]);
const PDF = bytes(0x25, 0x50, 0x44, 0x46, 0x2d, 0x31);
const JPEG = bytes(0xff, 0xd8, 0xff, 0xe0);
const PNG = bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
const WEBP = bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50);
const EXE = bytes(0x4d, 0x5a, 0x90, 0x00);

describe("the night rate (profil-tarifs)", () => {
  it("accepts whole euros from 130, with no ceiling", () => {
    expect(parseRate("130")).toEqual({ ok: true, value: 130 });
    expect(parseRate(" 450 ")).toEqual({ ok: true, value: 450 });
    expect(parseRate("1200")).toEqual({ ok: true, value: 1200 });
    expect(parseRate("150,00")).toEqual({ ok: true, value: 150 });
  });

  it("refuses below 130 and anything not a whole number", () => {
    for (const raw of ["129", "100", "0", "-150", "150,5", "150.25", "abc", "1e3"]) {
      expect(parseRate(raw).ok, raw).toBe(false);
    }
  });

  it("refuses an amount the database cannot hold", () => {
    expect(parseRate("99999999999").ok).toBe(false);
  });

  it("is refused by the form's check with a message on the rate", () => {
    expect(checkProfile({ ...blank, tarif: "129" }, context).errors.tarif).toBe("tarif");
    expect(checkProfile({ ...blank, tarif: "450" }, context).values.nightRateEur).toBe(450);
  });
});

describe("the radius of her zone (profil-zone-rayon-saisie)", () => {
  it("offers seven choices: her communes only, 10 to 50 km, and the whole country", () => {
    expect([...ZONE_CHOICES]).toEqual(["0", "10", "20", "30", "40", "50", "belgique"]);
  });

  it("reads each choice as a radius and a flag", () => {
    expect(parseZoneChoice("0")).toEqual({ radiusKm: 0, wholeBelgium: false });
    expect(parseZoneChoice("30")).toEqual({ radiusKm: 30, wholeBelgium: false });
    expect(parseZoneChoice(" 50 ")).toEqual({ radiusKm: 50, wholeBelgium: false });
    // « Toute la Belgique » holds the radius at 0, as the database checks.
    expect(parseZoneChoice("belgique")).toEqual({ radiusKm: 0, wholeBelgium: true });
  });

  it("refuses any value outside the seven choices", () => {
    for (const raw of ["5", "15", "60", "100", "-10", "10.0", "10 km", "Belgique", "abc"]) {
      expect(parseZoneChoice(raw), raw).toBeNull();
    }
    expect(checkProfile({ ...blank, rayon: "15" }, context).errors).toEqual({ rayon: "rayon" });
    expect(checkProfile({ ...blank, rayon: "15" }, context).values.zone).toBeNull();
  });

  it("keeps a valid choice, and keeps the stored radius when the form sends none", () => {
    expect(checkProfile({ ...blank, rayon: "20" }, context).values.zone).toEqual({ radiusKm: 20, wholeBelgium: false });
    expect(checkProfile(blank, context).values.zone).toBeNull();
  });

  it("is never missing: a new profile starts at her communes only", () => {
    expect(missingProfile({ ...complete.draft, zone: null }, true)).toEqual({});
    expect(zoneChoice({ radiusKm: 0, wholeBelgium: false })).toBe("0");
  });

  it("shows a stored radius as its choice", () => {
    expect(zoneChoice({ radiusKm: 40, wholeBelgium: false })).toBe("40");
    expect(zoneChoice({ radiusKm: 0, wholeBelgium: true })).toBe("belgique");
    expect(zoneChoice({ radiusKm: 15, wholeBelgium: false })).toBe("0");
  });

  it("reopens no review on a validated file", () => {
    expect(changeNeedsReview("valide", "details")).toBe(false);
  });
});

describe("the extra hour's rate (profil-tarifs)", () => {
  it("accepts whole euros from 1", () => {
    expect(parseExtraHourRate("1")).toEqual({ ok: true, value: 1 });
    expect(parseExtraHourRate(" 25 ")).toEqual({ ok: true, value: 25 });
  });

  it("refuses 0 and anything not a whole number", () => {
    for (const raw of ["0", "-5", "12,5", "abc"]) {
      expect(parseExtraHourRate(raw).ok, raw).toBe(false);
    }
  });

  it("is refused by the form's check with a message on its own field", () => {
    expect(checkProfile({ ...blank, tarifHeure: "0" }, context).errors).toEqual({ tarifHeure: "tarifHeure" });
    expect(checkProfile({ ...blank, tarifHeure: "20" }, context).values.extraHourRateEur).toBe(20);
  });

  it("is required to continue", () => {
    expect(missingProfile({ ...complete.draft, extraHourRateEur: null }, true)).toEqual({
      tarifHeure: "requis",
    });
  });
});

describe("step 2", () => {
  it("refuses to continue without a profession, a commune, a rate, a bio and a photo", () => {
    const { values } = checkProfile(blank, context);
    expect(missingProfile(values, false)).toEqual({
      profession: "requis",
      communes: "communesMin",
      tarif: "requis",
      tarifHeure: "requis",
      bio: "requis",
      photo: "photo",
    });
  });

  it("lets the trainings stay empty, and asks for no experience (onboarding-retour-1)", () => {
    expect(missingProfile(complete.draft, true)).toEqual({});
  });

  it("keeps every valid answer when another is wrong, so a partial save loses nothing", () => {
    const { values, errors } = checkProfile(
      { ...blank, profession: "puericultrice", communes: ["21009"], tarif: "129" },
      context,
    );
    expect(values.profession).toBe("puericultrice");
    expect(values.communes).toEqual(["21009"]);
    expect(values.nightRateEur).toBeNull();
    expect(errors).toEqual({ tarif: "tarif" });
  });

  it("refuses a bio over 500 characters", () => {
    expect(checkProfile({ ...blank, bio: "a".repeat(501) }, context).errors.bio).toBe("bioLongue");
    expect(checkProfile({ ...blank, bio: "a".repeat(500) }, context).errors.bio).toBeUndefined();
  });

  it("accepts one to fifty known communes, stored as NIS codes", () => {
    expect(checkProfile({ ...blank, communes: ["21009", "11002"] }, context).values.communes).toEqual([
      "21009",
      "11002",
    ]);
    expect(checkProfile({ ...blank, communes: ["Ixelles"] }, context).errors.communes).toBe("commune");
    const many = Array.from({ length: 51 }, (_, i) => String(10000 + i));
    const all = { ...context, isKnownCommune: () => true };
    expect(checkProfile({ ...blank, communes: many }, all).errors.communes).toBe("communesMax");
    expect(checkProfile({ ...blank, communes: many.slice(0, 50) }, all).errors.communes).toBeUndefined();
  });

  it("keeps the trainings as she wrote them, trimmed, up to 300 characters (onboarding-retour-1)", () => {
    const words = "Consultante en lactation IBCLC, portage, massage bébé";
    expect(checkProfile({ ...blank, formations: `  ${words}  ` }, context).values.formationsComplementaires).toBe(
      words,
    );
    const full = checkProfile({ ...blank, formations: "a".repeat(FORMATIONS_MAX) }, context);
    expect(full.errors.formations).toBeUndefined();
    expect(full.values.formationsComplementaires).toHaveLength(300);
    const long = checkProfile({ ...blank, formations: "a".repeat(FORMATIONS_MAX + 1) }, context);
    expect(long.errors.formations).toBe("formationsLongues");
    expect(long.values.formationsComplementaires).toBeNull();
    expect(checkProfile({ ...blank, formations: "   " }, context).values.formationsComplementaires).toBeNull();
  });
});

describe("languages (profil-langues)", () => {
  it("keeps the admitted languages, in the form's order", () => {
    const { values, errors } = checkProfile({ ...blank, langues: ["Anglais", "Français"] }, context);
    expect(errors.langues).toBeUndefined();
    expect(values.langues).toEqual(["Français", "Anglais"]);
  });

  it("refuses a value outside the list", () => {
    const { values, errors } = checkProfile({ ...blank, langues: ["Français", "Klingon"] }, context);
    expect(errors.langues).toBe("langue");
    expect(values.langues).toEqual([]);
  });

  it("does not block a step 2 without a language, nor a validated file's edit", () => {
    const { values } = checkProfile(blank, context);
    expect(missingProfile(values, false)).not.toHaveProperty("langues");
    expect(changeNeedsReview("valide", "details")).toBe(false);
  });
});

describe("the profession list (onboarding-retour-1)", () => {
  it("lists the three professions, then the two student years last", () => {
    expect(PROFESSIONS).toEqual([
      "sage_femme",
      "infirmiere_neonatologie",
      "puericultrice",
      "etudiante_sage_femme_3e",
      "etudiante_sage_femme_4e",
    ]);
    expect(STUDENTS).toEqual(["etudiante_sage_femme_3e", "etudiante_sage_femme_4e"]);
    expect(PROFESSIONS.slice(-2)).toEqual([...STUDENTS]);
  });

  it("counts both years, and only them, as students", () => {
    expect(isStudent("etudiante_sage_femme_3e")).toBe(true);
    expect(isStudent("etudiante_sage_femme_4e")).toBe(true);
    expect(isStudent("sage_femme")).toBe(false);
    expect(isStudent(null)).toBe(false);
  });
});

describe("the students switch (D-7)", () => {
  it.each(["etudiante_sage_femme_3e", "etudiante_sage_femme_4e"])(
    "refuses %s while the switch is off",
    (year) => {
      expect(checkProfile({ ...blank, profession: year }, context).errors.profession).toBe("etudiantesFermees");
    },
  );

  it.each(["etudiante_sage_femme_3e", "etudiante_sage_femme_4e"])("accepts %s while the switch is on", (year) => {
    const on = { ...context, studentsAdmitted: true };
    expect(checkProfile({ ...blank, profession: year }, on).values.profession).toBe(year);
  });

  it("lets a file that already carries a year keep it, or change it, when the switch goes off", () => {
    const carrying = { ...context, currentProfession: "etudiante_sage_femme_3e" as const };
    const third = { ...blank, profession: "etudiante_sage_femme_3e" };
    const fourth = { ...blank, profession: "etudiante_sage_femme_4e" };
    expect(checkProfile(third, carrying).values.profession).toBe("etudiante_sage_femme_3e");
    expect(checkProfile(fourth, carrying).values.profession).toBe("etudiante_sage_femme_4e");
  });

  it("never lets another profession move to a year while the switch is off", () => {
    const midwife = { ...context, currentProfession: "sage_femme" as const };
    const fourth = { ...blank, profession: "etudiante_sage_femme_4e" };
    expect(checkProfile(fourth, midwife).errors.profession).toBe("etudiantesFermees");
  });
});

describe("step 3", () => {
  it("asks each profession for exactly its documents, and offers the INAMI field where it applies", () => {
    expect(REQUIREMENTS.sage_femme).toEqual({ documents: ["diplome"], inami: "optional" });
    expect(REQUIREMENTS.infirmiere_neonatologie).toEqual({ documents: ["diplome"], inami: "optional" });
    expect(REQUIREMENTS.puericultrice).toEqual({ documents: ["diplome"], inami: false });
    expect(REQUIREMENTS.etudiante_sage_femme_3e).toEqual({
      documents: ["attestation_inscription"],
      inami: false,
    });
    expect(REQUIREMENTS.etudiante_sage_femme_4e).toEqual({
      documents: ["attestation_inscription"],
      inami: false,
    });
  });

  it("refuses to continue while a document is missing", () => {
    expect(missingDocuments({ ...complete, files: { photo: 1 } })).toEqual({ diplome: "document" });
    expect(areDocumentsComplete(complete)).toBe(true);
    const puericultrice = { ...complete, draft: { ...complete.draft, profession: "puericultrice" as const } };
    expect(areDocumentsComplete({ ...puericultrice, inamiNumber: null })).toBe(true);
  });

  it.each(["sage_femme", "infirmiere_neonatologie"] as const)(
    "lets a %s continue and submit with no INAMI number",
    (profession) => {
      const file = { ...complete, draft: { ...complete.draft, profession }, inamiNumber: null };
      expect(missingDocuments(file)).toEqual({});
      expect(areDocumentsComplete(file)).toBe(true);
      expect(firstIncompleteStep(file)).toBe("declarations");
      expect(canSubmit(file, DECLARATIONS)).toBe(true);
    },
  );

  it.each(["etudiante_sage_femme_3e", "etudiante_sage_femme_4e"] as const)(
    "asks %s for the attendance certificate",
    (year) => {
      const file = { ...complete, draft: { ...complete.draft, profession: year }, inamiNumber: null };
      expect(missingDocuments({ ...file, files: { photo: 1 } })).toEqual({ attestation_inscription: "document" });
      expect(areDocumentsComplete({ ...file, files: { photo: 1, attestation_inscription: 1 } })).toBe(true);
    },
  );

  it("normalises the INAMI number to eleven digits", () => {
    expect(normalizeInami("1-23456-78-901")).toBe("12345678901");
    expect(normalizeInami("123 456 789 01")).toBe("12345678901");
    expect(normalizeInami("1234567890")).toBeNull();
    expect(normalizeInami("1234567890a")).toBeNull();
  });

  it("refuses a document over 10 MB or not PDF, JPEG, PNG or WebP", () => {
    const ctx = { profession: "sage_femme" as const, existing: 0 };
    expect(checkUpload("diplome", "application/pdf", 10 * 1024 * 1024, ctx)).toBeNull();
    expect(checkUpload("diplome", "application/pdf", 10 * 1024 * 1024 + 1, ctx)).toBe("taille");
    expect(checkUpload("diplome", "image/gif", 1000, ctx)).toBe("type");
    expect(checkUpload("diplome", "application/x-msdownload", 1000, ctx)).toBe("type");
  });

  it("refuses a photo over 5 MB or not JPEG, PNG or WebP", () => {
    const ctx = { profession: null, existing: 0 };
    expect(checkUpload("photo", "image/webp", 5 * 1024 * 1024, ctx)).toBeNull();
    expect(checkUpload("photo", "image/jpeg", 5 * 1024 * 1024 + 1, ctx)).toBe("taille");
    expect(checkUpload("photo", "application/pdf", 1000, ctx)).toBe("type");
  });

  it("takes one to three files per document, and only the documents of her profession", () => {
    expect(checkUpload("diplome", "image/png", 1000, { profession: "sage_femme", existing: 3 })).toBe("nombre");
    expect(
      checkUpload("attestation_inscription", "image/png", 1000, { profession: "sage_femme", existing: 0 }),
    ).toBe("genre");
  });

  it("rejects an upload whose content does not match its declared type", () => {
    expect(uploadMatches("diplome", "application/pdf", 1000, PDF)).toBe(true);
    expect(uploadMatches("diplome", "image/jpeg", 1000, JPEG)).toBe(true);
    expect(uploadMatches("photo", "image/png", 1000, PNG)).toBe(true);
    expect(uploadMatches("photo", "image/webp", 1000, WEBP)).toBe(true);
    // A renamed executable.
    expect(uploadMatches("diplome", "application/pdf", 1000, EXE)).toBe(false);
    expect(uploadMatches("diplome", "image/png", 1000, JPEG)).toBe(false);
    expect(uploadMatches("photo", "image/jpeg", 6 * 1024 * 1024, JPEG)).toBe(false);
  });
});

describe("the steps", () => {
  it("sends a draft to the first incomplete step", () => {
    const empty: FileState = {
      status: "brouillon",
      draft: { ...complete.draft, profession: null },
      inamiNumber: null,
      professionalStatus: null,
      files: {},
    };
    expect(firstIncompleteStep(empty)).toBe("profil");
    expect(firstIncompleteStep({ ...complete, files: { photo: 1 } })).toBe("justificatifs");
    expect(firstIncompleteStep(complete)).toBe("declarations");
  });

  it("opens a later step only once the earlier ones are complete", () => {
    const atProfile = { ...complete, files: {} };
    expect(canOpenStep(atProfile, "profil")).toBe(true);
    expect(canOpenStep(atProfile, "justificatifs")).toBe(false);
    expect(canOpenStep(atProfile, "declarations")).toBe(false);
    expect(canOpenStep(complete, "profil")).toBe(true);
    expect(canOpenStep(complete, "declarations")).toBe(true);
  });
});

describe("step 4 and the states", () => {
  it("submits only with a status and the nine declarations ticked", () => {
    expect(DECLARATIONS).toHaveLength(9);
    expect(DECLARATIONS).toContain("changement_de_situation");
    expect(DECLARATIONS.slice(6)).toEqual(["statut_honneur", "mise_en_relation", "charte"]);
    expect(DECLARATIONS.at(-1)).toBe("charte");
    expect(DECLARATIONS_VERSION).toBe("answers-2026-12-18");
    expect(DECLARATIONS_VERSION).not.toBe("feedback-2026-10-23");
    expect(canSubmit(complete, DECLARATIONS)).toBe(true);
    expect(canSubmit({ ...complete, professionalStatus: null }, DECLARATIONS)).toBe(false);
    for (const missing of DECLARATIONS) {
      expect(canSubmit(complete, DECLARATIONS.filter((d) => d !== missing))).toBe(false);
    }
    expect(canSubmit({ ...complete, files: { photo: 1 } }, DECLARATIONS)).toBe(false);
    expect(canSubmit({ ...complete, status: "en_attente" }, DECLARATIONS)).toBe(false);
  });

  it("keeps a waiting file waiting whatever she edits", () => {
    for (const change of ["profession", "documents", "details"] as const) {
      expect(changeNeedsReview("en_attente", change)).toBe(false);
    }
    // Reopening is her choice, for a profession whose documents she has not provided yet.
    expect(reopenedStatus("en_attente")).toBe("brouillon");
    expect(reopenedStatus("refuse")).toBe("refuse");
  });

  it("sends a validated file back to review on a new profession or any document change", () => {
    expect(changeNeedsReview("valide", "profession")).toBe(true);
    expect(changeNeedsReview("valide", "documents")).toBe(true);
    // Trainings, rate, zone, bio and photo apply at once.
    expect(changeNeedsReview("valide", "details")).toBe(false);
    // Reopened, she resubmits through step 4, which appends seven new declarations.
    expect(reopenedStatus("valide")).toBe("brouillon");
    expect(canSubmit({ ...complete, status: reopenedStatus("valide") }, DECLARATIONS)).toBe(true);
  });
});

describe("the declarations of a new version (onboarding-retour-1)", () => {
  it("asks a submitted file with an older version to accept them again", () => {
    for (const status of ["en_attente", "complement_demande", "valide"] as const) {
      expect(needsNewDeclarations(status, "cdc-2026-08-02")).toBe(true);
      expect(needsNewDeclarations(status, null)).toBe(true);
      expect(needsNewDeclarations(status, DECLARATIONS_VERSION)).toBe(false);
    }
  });

  it("never asks a draft or a refused file", () => {
    // A draft accepts on step 4, and a refused file has no space to open.
    expect(needsNewDeclarations("brouillon", "cdc-2026-08-02")).toBe(false);
    expect(needsNewDeclarations("brouillon", null)).toBe(false);
    expect(needsNewDeclarations("refuse", "cdc-2026-08-02")).toBe(false);
  });
});

describe("who reads a file", () => {
  const owner = "user-1";

  it("lets its owner and an admin read it", () => {
    expect(canReadFile(owner, { id: owner, role: "professionnel" })).toBe(true);
    expect(canReadFile(owner, { id: "admin-1", role: "admin" })).toBe(true);
  });

  it("refuses a signed-out visitor, a parent and another professional", () => {
    expect(canReadFile(owner, null)).toBe(false);
    expect(canReadFile(owner, { id: "parent-1", role: "parent" })).toBe(false);
    expect(canReadFile(owner, { id: "user-2", role: "professionnel" })).toBe(false);
  });

  // Spec (candidature-et-reservation, D-75): a signed-in parent reads a
  // validated professional's photo, never her documents, never a photo of a
  // profile that is not validated.
  it("lets a parent read a validated professional's photo, and nothing else", () => {
    const parent = { id: "parent-1", role: "parent" } as const;
    expect(canReadFile(owner, parent, { kind: "photo", profileStatus: "valide" })).toBe(true);
    expect(canReadFile(owner, parent, { kind: "diplome", profileStatus: "valide" })).toBe(false);
    expect(canReadFile(owner, parent, { kind: "attestation_inscription", profileStatus: "valide" })).toBe(false);
    expect(canReadFile(owner, parent, { kind: "photo", profileStatus: "en_attente" })).toBe(false);
    expect(canReadFile(owner, null, { kind: "photo", profileStatus: "valide" })).toBe(false);
    expect(canReadFile(owner, { id: "user-2", role: "professionnel" }, { kind: "photo", profileStatus: "valide" })).toBe(false);
  });
});

describe("sending a file back after a complément (verification-back-office)", () => {
  it("sends back a complete file that was asked for a complément", () => {
    expect(canResend({ ...complete, status: "complement_demande" })).toBe(true);
  });

  it("refuses from any other state", () => {
    for (const status of ["brouillon", "en_attente", "valide", "refuse"] as const) {
      expect(canResend({ ...complete, status })).toBe(false);
    }
  });

  it("refuses an incomplete file", () => {
    expect(canResend({ ...complete, status: "complement_demande", files: { photo: 1 } })).toBe(false);
  });
});

describe("recording an upload under the profile's lock (onboarding-upload-limit-race)", () => {
  // Spec: the guard's outcome decides the answer and whether the uploaded
  // object is deleted; only "over the limit" and "failed" delete it.
  it("records a file the guard let through, and keeps its object", () => {
    expect(recordOutcome({ inserted: true, keyRecorded: true })).toBe("enregistre");
    expect(recordAnswer("enregistre")).toEqual({ error: null, discard: false });
  });

  it("refuses a fourth file of a kind with « nombre » and deletes its object", () => {
    expect(recordOutcome({ inserted: false, keyRecorded: false })).toBe("limite");
    expect(recordAnswer("limite")).toEqual({ error: "nombre", discard: true });
  });

  it("refuses a key another confirm recorded first, and keeps the object that row points at", () => {
    expect(recordOutcome({ inserted: false, keyRecorded: true })).toBe("doublon");
    expect(recordAnswer("doublon")).toEqual({ error: "echec", discard: false });
  });

  it("answers a failed insert with « echec » and deletes its object", () => {
    expect(recordAnswer("echec")).toEqual({ error: "echec", discard: true });
  });
});

describe("replacesPhotos", () => {
  it("replaces her other photos when a photo is recorded", () => {
    expect(replacesPhotos("photo", "enregistre")).toBe(true);
  });

  it("keeps her photos when a photo is refused, a duplicate or failed", () => {
    expect(replacesPhotos("photo", "limite")).toBe(false);
    expect(replacesPhotos("photo", "doublon")).toBe(false);
    expect(replacesPhotos("photo", "echec")).toBe(false);
  });

  it("never replaces anything for a document, recorded or not", () => {
    for (const kind of ["diplome", "attestation_inscription"] as const) {
      expect(replacesPhotos(kind, "enregistre")).toBe(false);
      expect(replacesPhotos(kind, "limite")).toBe(false);
    }
  });
});

describe("the garde that stays open while her declarations are old", () => {
  // 21:00 in Brussels on 2026-12-20.
  const now = new Date("2026-12-20T20:00:00Z");
  const garde = { status: "confirmee" as const, nightDate: "2026-12-21", startTime: "20:00", extraHours: 0 };

  it("opens a confirmed garde that starts within 24 hours for a valide profile", () => {
    expect(isInDeclarationsGrace("valide", garde, now)).toBe(true);
  });

  it("opens a night already under way, until it ends", () => {
    expect(isInDeclarationsGrace("valide", { ...garde, nightDate: "2026-12-20" }, now)).toBe(true);
  });

  it("closes a garde that starts after the next 24 hours", () => {
    expect(isInDeclarationsGrace("valide", { ...garde, nightDate: "2026-12-22" }, now)).toBe(false);
  });

  it("closes a garde whose night has ended", () => {
    expect(isInDeclarationsGrace("valide", { ...garde, nightDate: "2026-12-19" }, now)).toBe(false);
  });

  it("closes a garde that is not confirmed", () => {
    expect(isInDeclarationsGrace("valide", { ...garde, status: "annulee" }, now)).toBe(false);
  });

  it.each(["en_attente", "complement_demande", "brouillon", "refuse"] as const)(
    "closes it for a profile that is %s",
    (status) => {
      expect(isInDeclarationsGrace(status, garde, now)).toBe(false);
    },
  );
});
