import { describe, expect, it } from "vitest";

import { PROFESSIONAL_REQUESTS_PATH } from "@/lib/demandes/paths";
import { AVAILABILITY_PATH } from "@/lib/disponibilites/paths";
import { PROFESSIONAL_MESSAGES_PATH } from "@/lib/messagerie/paths";
import { PROFESSIONAL_BOOKINGS_PATH } from "@/lib/reservations/paths";

import { FEE_PATH, FEE_RETURN_PATH } from "./paths";
import { adminFeeState, FEE_SESSION_KIND, feeOwed, isFeeGated, isFeeSession } from "./rules";

/** Spec (JAM-630): the registration fee's pure rules. */
describe("feeOwed", () => {
  it("is owed by a validated professional with nothing settled", () => {
    expect(feeOwed("valide", [])).toBe(true);
    expect(feeOwed("valide", ["en_attente"])).toBe(true);
    expect(feeOwed("valide", ["terminee", "terminee"])).toBe(true);
  });

  it("is not owed once paid or exempt", () => {
    expect(feeOwed("valide", ["payee"])).toBe(false);
    expect(feeOwed("valide", ["dispensee"])).toBe(false);
    expect(feeOwed("valide", ["terminee", "payee"])).toBe(false);
  });

  it("is not owed before the founders validate the file (answer Q1)", () => {
    for (const status of ["brouillon", "en_attente", "complement_demande", "refuse"] as const) {
      expect(feeOwed(status, [])).toBe(false);
    }
    expect(feeOwed(null, [])).toBe(false);
  });
});

describe("isFeeGated", () => {
  it("closes the requests, the gardes, the availability and the messages, and every page below them", () => {
    for (const path of [PROFESSIONAL_REQUESTS_PATH, PROFESSIONAL_BOOKINGS_PATH, AVAILABILITY_PATH, PROFESSIONAL_MESSAGES_PATH]) {
      expect(isFeeGated(path)).toBe(true);
      expect(isFeeGated(`${path}/0b7e1c1e-5a8f-4e4a-9d8e-1f2a3b4c5d6e`)).toBe(true);
    }
  });

  it("keeps her home, her file, the onboarding and the fee's return open", () => {
    for (const path of [
      FEE_PATH,
      FEE_RETURN_PATH,
      "/espace/professionnelle/profil",
      "/espace/professionnelle/inscription/profil",
      "/espace/professionnelle/declarations",
      "/espace/professionnelle/demandesx",
    ]) {
      expect(isFeeGated(path)).toBe(false);
    }
  });
});

describe("isFeeSession", () => {
  it("reads the fee's Checkout from its mode and metadata", () => {
    expect(isFeeSession({ mode: "payment", metadata: { kind: FEE_SESSION_KIND } })).toBe(true);
    expect(isFeeSession({ mode: "payment", metadata: { kind: "une_nuit" } })).toBe(false);
    expect(isFeeSession({ mode: "subscription", metadata: { kind: FEE_SESSION_KIND } })).toBe(false);
    expect(isFeeSession({ mode: "payment", metadata: null })).toBe(false);
  });
});

describe("adminFeeState", () => {
  const paidAt = new Date("2026-12-02T10:00:00Z");

  it("says paid with the date, exempt, or not paid", () => {
    expect(adminFeeState([{ status: "terminee", paidAt: null }, { status: "payee", paidAt }])).toEqual({ kind: "payee", paidAt });
    expect(adminFeeState([{ status: "dispensee", paidAt: null }])).toEqual({ kind: "dispensee" });
    expect(adminFeeState([])).toEqual({ kind: "nonPayee" });
    expect(adminFeeState([{ status: "en_attente", paidAt: null }])).toEqual({ kind: "nonPayee" });
  });
});
