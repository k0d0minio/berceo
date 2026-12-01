import { beforeEach, describe, expect, it, vi } from "vitest";

import type { User } from "@/db";

/*
 * Written from JAM-651's spec and Jamie's answers (2026-12-01), not from the
 * implementation: a garde to come refuses both acts before anything changes;
 * a family's subscription stops renewing first, and Stripe's refusal stops the
 * act; the pause is the founders' suspension with the holder as its author,
 * held again in its SQL; the deletion needs her last name and is the pause,
 * then the anonymisation.
 */

const m = vi.hoisted(() => ({
  upcomingGardes: vi.fn(async (_userId: string): Promise<unknown[]> => []),
  suspendAccount: vi.fn(async (..._args: unknown[]): Promise<{ ok: true; declined: string[] } | { ok: false; error: string }> => ({
    ok: true,
    declined: ["a-1"],
  })),
  reactivateAccount: vi.fn(async (..._args: unknown[]): Promise<{ ok: true } | { ok: false; error: string }> => ({ ok: true })),
  deleteAccount: vi.fn(async (..._args: unknown[]): Promise<{ ok: true } | { ok: false; error: string }> => ({ ok: true })),
  endAtPeriodEnd: vi.fn(async (_userId: string, _now: Date) => true),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/admin/accounts", () => ({
  upcomingGardes: m.upcomingGardes,
  suspendAccount: m.suspendAccount,
  reactivateAccount: m.reactivateAccount,
  deleteAccount: m.deleteAccount,
}));
vi.mock("@/lib/abonnements/subscriptions", () => ({ endAtPeriodEnd: m.endAtPeriodEnd }));
vi.mock("@/lib/admin/journal", () => ({
  fullName: (p: { firstName: string; lastName: string }) => `${p.firstName} ${p.lastName}`,
}));

const { deleteOwnAccount, pauseOwnAccount, resumeOwnAccount } = await import("./account");

const now = new Date("2026-12-01T10:00:00Z");
const person = (role: User["role"]) =>
  ({ id: `u-${role}`, firstName: "Julie", lastName: "Dupré", role }) as User;
const family = person("parent");
const professional = person("professionnel");
const self = (user: User) => ({ id: user.id, name: "Julie Dupré" });

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("« Suspendre mon compte »", () => {
  it("pauses a family's account with her as the author, after her subscription stops renewing", async () => {
    expect(await pauseOwnAccount(family, now)).toEqual({ ok: true, declined: ["a-1"] });
    expect(m.endAtPeriodEnd).toHaveBeenCalledWith(family.id, now);
    expect(m.suspendAccount).toHaveBeenCalledWith(family.id, self(family), now, { refuseUpcoming: true });
  });

  it("pauses a professional's account and touches no subscription", async () => {
    expect(await pauseOwnAccount(professional, now)).toMatchObject({ ok: true });
    expect(m.endAtPeriodEnd).not.toHaveBeenCalled();
    expect(m.suspendAccount).toHaveBeenCalledWith(professional.id, self(professional), now, { refuseUpcoming: true });
  });

  it("refuses while a garde is to come, before the subscription is touched", async () => {
    m.upcomingGardes.mockResolvedValueOnce([{ bookingId: "b-1" }]);
    expect(await pauseOwnAccount(family, now)).toEqual({ ok: false, error: "gardesAVenir" });
    expect(m.endAtPeriodEnd).not.toHaveBeenCalled();
    expect(m.suspendAccount).not.toHaveBeenCalled();
  });

  it("changes nothing when Stripe refuses to stop the subscription", async () => {
    m.endAtPeriodEnd.mockResolvedValueOnce(false);
    expect(await pauseOwnAccount(family, now)).toEqual({ ok: false, error: "abonnement" });
    expect(m.suspendAccount).not.toHaveBeenCalled();
  });

  it("says a garde booked meanwhile, as the suspension's SQL refused it", async () => {
    m.suspendAccount.mockResolvedValueOnce({ ok: false, error: "gardesAVenir" });
    expect(await pauseOwnAccount(family, now)).toEqual({ ok: false, error: "gardesAVenir" });
  });

  it("never acts on a founder's account", async () => {
    expect(await pauseOwnAccount(person("admin"), now)).toEqual({ ok: false, error: "generique" });
    expect(m.suspendAccount).not.toHaveBeenCalled();
  });
});

describe("« Réactiver mon compte »", () => {
  it("lifts only her own pause", async () => {
    expect(await resumeOwnAccount(family, now)).toBe(true);
    expect(m.reactivateAccount).toHaveBeenCalledWith(family.id, self(family), now, { ownPause: true });
  });

  it("says when the pause was not lifted", async () => {
    m.reactivateAccount.mockResolvedValueOnce({ ok: false, error: "nonSuspendu" });
    expect(await resumeOwnAccount(family, now)).toBe(false);
  });
});

describe("« Supprimer mon compte »", () => {
  it("refuses a last name that is not hers, and changes nothing", async () => {
    expect(await deleteOwnAccount(family, "Martin", now)).toEqual({ ok: false, error: "nomDifferent" });
    expect(m.endAtPeriodEnd).not.toHaveBeenCalled();
    expect(m.suspendAccount).not.toHaveBeenCalled();
    expect(m.deleteAccount).not.toHaveBeenCalled();
  });

  it("stops the subscription, pauses, then anonymises, her last name typed in any case", async () => {
    expect(await deleteOwnAccount(family, "dupre", now)).toEqual({ ok: true, declined: ["a-1"] });
    expect(m.endAtPeriodEnd).toHaveBeenCalledWith(family.id, now);
    expect(m.suspendAccount).toHaveBeenCalledWith(family.id, self(family), now, { refuseUpcoming: true });
    expect(m.deleteAccount).toHaveBeenCalledWith(family.id, "dupre", self(family), now);
  });

  it("refuses while a garde is to come", async () => {
    m.upcomingGardes.mockResolvedValueOnce([{ bookingId: "b-1" }]);
    expect(await deleteOwnAccount(professional, "Dupré", now)).toEqual({ ok: false, error: "gardesAVenir" });
    expect(m.deleteAccount).not.toHaveBeenCalled();
  });

  it("deletes nothing when Stripe refuses to stop the subscription", async () => {
    m.endAtPeriodEnd.mockResolvedValueOnce(false);
    expect(await deleteOwnAccount(family, "Dupré", now)).toEqual({ ok: false, error: "abonnement" });
    expect(m.suspendAccount).not.toHaveBeenCalled();
    expect(m.deleteAccount).not.toHaveBeenCalled();
  });

  it("deletes nothing when the pause is refused", async () => {
    m.suspendAccount.mockResolvedValueOnce({ ok: false, error: "gardesAVenir" });
    expect(await deleteOwnAccount(family, "Dupré", now)).toEqual({ ok: false, error: "gardesAVenir" });
    expect(m.deleteAccount).not.toHaveBeenCalled();
  });
});
