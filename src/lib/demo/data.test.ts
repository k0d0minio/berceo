import { describe, expect, it } from "vitest";

import { isDemoAddress, signInAddress } from "./accounts";
import { brusselsToday, buildDemoData } from "../../../scripts/demo/data";

const TODAY = "2026-12-03";
const identities = { admin: "auth-admin", parent: "auth-parent", professionnel: "auth-professionnel" };
const { rows, accounts } = buildDemoData(TODAY, identities);

/** Every string value in the rows whose key names a Stripe id. */
function stripeIds(): string[] {
  const ids: string[] = [];
  for (const list of Object.values(rows)) {
    for (const row of list as Record<string, unknown>[]) {
      for (const [key, value] of Object.entries(row)) {
        if (/^stripe/i.test(key) && typeof value === "string") ids.push(value);
      }
    }
  }
  return ids;
}

describe("the demo data set (JAM-462)", () => {
  it("uses only test+berceo-* addresses: no real person", () => {
    expect(rows.users.length).toBeGreaterThan(10);
    for (const user of rows.users) expect(isDemoAddress(user.email)).toBe(true);
    expect(new Set(rows.users.map((user) => user.email)).size).toBe(rows.users.length);
  });

  it("has one sign-in account for each role, joined to its Neon Auth identity", () => {
    const signIn = accounts.filter((account) => account.signIn);
    expect(signIn.map((account) => account.role).sort()).toEqual(["admin", "parent", "professionnel"]);
    for (const account of signIn) {
      const user = rows.users.find((row) => row.id === account.id)!;
      expect(user.email).toBe(signInAddress(account.role));
      expect(user.authUserId).toBe(identities[account.role]);
    }
    const others = rows.users.filter((user) => !Object.values(identities).includes(user.authUserId));
    for (const user of others) expect(user.authUserId.startsWith("demo-")).toBe(true);
  });

  it("carries only made-up Stripe ids", () => {
    const ids = stripeIds();
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) expect(id).toMatch(/_demo_/);
  });

  it("has two founders, families on each plan and on Une nuit, and one with no plan", () => {
    expect(rows.users.filter((user) => user.role === "admin")).toHaveLength(2);
    const active = rows.subscriptions.filter((row) => row.status === "active").map((row) => row.plan).sort();
    expect(active).toEqual(["decouverte", "parenthese", "premium", "serenite"]);
    expect(rows.subscriptions.some((row) => row.status === "impayee")).toBe(true);
    expect(rows.nightPasses.filter((row) => row.status === "payee")).toHaveLength(1);
    expect(rows.families.length).toBeGreaterThan(rows.subscriptions.length + rows.nightPasses.length);
  });

  it("has at least six validated professionals in at least four communes, each with a photo, a rate and a settled fee", () => {
    const validated = rows.professionalProfiles.filter((row) => row.status === "valide");
    expect(validated.length).toBeGreaterThanOrEqual(6);
    const ids = new Set(validated.map((row) => row.id));
    const communes = new Set(rows.professionalCommunes.filter((row) => ids.has(row.profileId)).map((row) => row.communeIns));
    expect(communes.size).toBeGreaterThanOrEqual(4);
    for (const profile of validated) {
      expect(profile.nightRateEur).toBeGreaterThan(0);
      expect(rows.professionalDocuments.some((doc) => doc.profileId === profile.id && doc.kind === "photo")).toBe(true);
      expect(rows.registrationFees.some((fee) => fee.userId === profile.userId)).toBe(true);
    }
    expect(rows.professionalProfiles.some((row) => row.status === "en_attente")).toBe(true);
    expect(rows.professionalProfiles.some((row) => row.status === "complement_demande")).toBe(true);
  });

  it("has single and regular requests, an adapted schedule, answers and conversations", () => {
    expect(rows.careRequests.some((row) => row.seriesId)).toBe(true);
    expect(rows.careRequests.some((row) => !row.seriesId)).toBe(true);
    expect(rows.careRequests.some((row) => row.requestedStartTime)).toBe(true);
    expect(rows.applications.some((row) => row.proposedStartTime)).toBe(true);
    expect(rows.careRequests.some((row) => row.status === "ouverte")).toBe(true);
    expect(rows.conversations.length).toBeGreaterThan(5);
    expect(rows.messages.some((row) => row.author === "famille")).toBe(true);
    expect(rows.messages.some((row) => row.author === "professionnelle")).toBe(true);
  });

  it("has gardes past, tonight and to come, and a cancellation by each side and by Berceo", () => {
    const confirmed = rows.bookings.filter((row) => (row.status ?? "confirmee") === "confirmee");
    expect(confirmed.some((row) => row.nightDate < TODAY)).toBe(true);
    expect(confirmed.some((row) => row.nightDate === TODAY)).toBe(true);
    expect(confirmed.some((row) => row.nightDate > TODAY)).toBe(true);
    const by = new Set(rows.bookings.filter((row) => row.status === "annulee").map((row) => row.cancelledBy));
    expect([...by].sort()).toEqual(["berceo", "famille", "professionnelle"]);
    expect(rows.bookings.some((row) => row.cancellationKind === "absence" && row.disputedAt)).toBe(true);
    expect(rows.ratings.length).toBeGreaterThan(0);
    expect(rows.favourites.length).toBeGreaterThan(0);
  });

  it("writes a service fee and a credit only before JAM-623: none in the last 30 days", () => {
    expect(rows.payments.length).toBeGreaterThan(0);
    expect(rows.credits.length).toBeGreaterThan(0);
    const limit = new Date(`${TODAY}T00:00:00Z`).getTime() - 30 * 24 * 3600 * 1000;
    for (const payment of rows.payments) expect(payment.createdAt!.getTime()).toBeLessThan(limit);
    for (const credit of rows.credits) expect(credit.issuedAt!.getTime()).toBeLessThan(limit);
  });

  it("gives today's date in Brussels", () => {
    expect(brusselsToday(new Date("2026-12-03T23:30:00Z"))).toBe("2026-12-04");
  });
});
