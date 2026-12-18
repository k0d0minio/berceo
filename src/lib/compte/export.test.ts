import { describe, expect, it } from "vitest";

import type { User } from "@/db";

import { buildExport, exportFileName, type ExportRows } from "./export";

/*
 * JAM-949: the file holds her own data and nothing of another person's or of
 * Stripe's or the storage's: no Stripe id, no storage key, no other user's id.
 */

const now = new Date("2026-12-18T09:00:00Z");
const d = new Date("2026-12-01T10:00:00Z");
const OTHER = "other-user-id";

const rows = (role: User["role"]): ExportRows =>
  ({
    user: { id: "me", role, firstName: "Julie", lastName: "Dupré", email: "julie@example.be", phone: "+32470000000", stripeCustomerId: "cus_SECRET", authUserId: "auth_SECRET", endEmailsToken: "tok_SECRET", createdAt: d, suspendedAt: null },
    consents: [{ document: "cgu", version: "1", acceptedAt: d }],
    family: { communeIns: "21004", postcode: "1000", locality: "Bruxelles", street: "Rue", houseNumber: "1", box: null, accessNotes: null, context: null, createdAt: d, updatedAt: d },
    profile: { status: "validee", profession: "sage_femme", inamiNumber: "12345678901", createdAt: d, updatedAt: d },
    communes: ["21004"],
    reach: ["21004"],
    availability: [{ nightDate: "2026-12-20" }],
    declarations: [{ declaration: "a", version: "1", acceptedAt: d }],
    documents: [{ kind: "diplome", fileName: "d.pdf", uploadedAt: d, storageKey: "KEY_SECRET" }],
    requests: [{ id: "r1", status: "ouverte", nightDate: "2026-12-20", familyUserId: "me", priorityProfileId: OTHER }],
    requestAddresses: { r1: { street: "Rue", houseNumber: "1", box: null } },
    applications: [{ requestId: "r1", profileId: OTHER, status: "en_attente", nightRateEur: 150, answeredAt: d }],
    bookings: [{ id: "b1", requestId: "r1", nightDate: "2026-12-20", profileId: OTHER, familyUserId: "me", cancelledByUserId: OTHER, reportHandledBy: OTHER, disputedByUserId: OTHER, cancellationNote: "NOTEFONDATEURS", confirmedAt: d, status: "confirmee" }],
    ratingsGiven: [{ bookingId: "b1", raterSide: "famille", raterUserId: "me", ratedUserId: OTHER, score1: 5, score2: 5, score3: 5, score4: 5, createdAt: d }],
    ratingsReceived: [{ bookingId: "b2", raterSide: "professionnelle", raterUserId: OTHER, ratedUserId: "me", score1: 4, score2: 4, score3: 4, score4: 4, createdAt: d }],
    marks: [{ profileId: "p1", createdAt: d }],
    subscriptions: [{ plan: "serenite", status: "active", stripeCustomerId: "cus_SECRET", stripeSubscriptionId: "sub_SECRET", stripeCheckoutSessionId: "cs_SECRET", createdAt: d }],
    nightPasses: [{ status: "payee", stripeCustomerId: "cus_SECRET", stripeCheckoutSessionId: "cs_SECRET", stripePaymentIntentId: "pi_SECRET", createdAt: d }],
    messages: [{ conversationId: "c1", body: "Bonjour", createdAt: d }],
  }) as unknown as ExportRows;

describe("a family's file (JAM-949)", () => {
  const text = JSON.stringify(buildExport(rows("parent"), now));

  it("holds her own parts", () => {
    const file = buildExport(rows("parent"), now);
    expect(file.compte.email).toBe("julie@example.be");
    for (const key of ["consentements", "profilFamille", "demandes", "reservations", "favoris", "abonnements", "passesNuit", "evaluations", "messagesEcrits"]) {
      expect(file).toHaveProperty(key);
    }
    expect(file).not.toHaveProperty("profilProfessionnelle");
  });

  it("holds nothing of Stripe, of storage or of another person", () => {
    expect(text).not.toMatch(/SECRET/i);
    expect(text).not.toMatch(/stripe/i);
    expect(text).not.toContain(OTHER);
  });

  it("holds no note written by the founders", () => {
    expect(text).not.toContain("NOTEFONDATEURS");
  });
});

describe("a professional's file (JAM-949)", () => {
  const file = buildExport(rows("professionnel"), now);
  const text = JSON.stringify(file);

  it("holds her profile, communes, availability, declarations and documents by type, name and date", () => {
    for (const key of ["profilProfessionnelle", "communes", "disponibilites", "declarations", "documents"]) {
      expect(file).toHaveProperty(key);
    }
    expect("documents" in file && file.documents).toEqual([{ type: "diplome", nom: "d.pdf", ajouteLe: d }]);
  });

  it("holds no storage key, no Stripe id and no other person's id", () => {
    expect(text).not.toMatch(/SECRET/i);
    expect(text).not.toContain(OTHER);
  });
});

describe("her ratings in the file (JAM-949)", () => {
  const rating = (published: boolean, score: number, bookingStatus: "confirmee" | "annulee" = "confirmee") => ({
    raterSide: "famille" as const, score1: score, score2: score, score3: score, score4: score, createdAt: d, published, bookingStatus,
  });
  const withRatings: ExportRows = {
    ...rows("parent"),
    ratingsGiven: [rating(true, 5), rating(false, 2)],
    ratingsReceived: [rating(false, 1)],
  };
  const file = buildExport(withRatings, now);

  it("holds only the published ones", () => {
    expect(file.evaluations.donnees).toEqual([{ cote: "famille", note1: 5, note2: 5, note3: 5, note4: 5, creeLe: d }]);
    expect(file.evaluations.recues).toEqual([]);
  });

  it("leaves an unpublished rating out", () => {
    const text = JSON.stringify(file.evaluations);
    expect(text).not.toContain('"note1":2');
    expect(text).not.toContain('"note1":1');
  });

  it("holds no garde id", () => {
    expect(JSON.stringify(file.evaluations)).not.toMatch(/garde|b1/);
  });

  it("leaves out a published rating whose garde was cancelled", () => {
    const cancelled = buildExport(
      { ...rows("parent"), ratingsGiven: [rating(true, 3, "annulee")], ratingsReceived: [rating(true, 4, "annulee")] },
      now,
    );
    expect(cancelled.evaluations.donnees).toEqual([]);
    expect(cancelled.evaluations.recues).toEqual([]);
  });
});

describe("the file's name", () => {
  it("carries the server's date", () => {
    expect(exportFileName(now)).toBe("berceo-mes-donnees-2026-12-18.json");
  });
});
