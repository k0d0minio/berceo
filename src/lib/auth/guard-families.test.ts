import { beforeEach, describe, expect, it, vi } from "vitest";

/*
 * Spec (JAM-709): while `families-open` is off, `requireAccess` sends a
 * signed-in family away from every page, route and action of her space, to
 * the route that ends her session. While open, she gets in as before. Other
 * roles never read the flag. The session, the flag and the professional's
 * checks are mocked at their module boundary.
 */

const m = vi.hoisted(() => {
  class Redirected extends Error {
    constructor(readonly to: string) {
      super(`redirect ${to}`);
    }
  }
  return {
    Redirected,
    currentUser: vi.fn(),
    familiesOpen: vi.fn(async () => true),
    mustRenewDeclarations: vi.fn<(userId: string) => Promise<boolean>>(async () => false),
    feeOwedNow: vi.fn<(userId: string) => Promise<boolean>>(async () => false),
  };
});

vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new m.Redirected(to);
  },
  notFound: () => {
    throw new m.Redirected("404");
  },
}));
vi.mock("./current-user", () => ({ currentUser: m.currentUser }));
vi.mock("@/flags", () => ({ familiesOpen: m.familiesOpen }));
vi.mock("@/lib/professionnelle/declarations", () => ({ mustRenewDeclarations: m.mustRenewDeclarations }));
vi.mock("@/lib/frais-inscription/fees", () => ({ feeOwedNow: m.feeOwedNow }));

const { requireAccess } = await import("./guard");

const user = (role: "parent" | "professionnel") => ({ id: `u-${role}`, role, suspendedAt: null });

async function outcome(path: string): Promise<{ redirect: string } | { user: unknown }> {
  try {
    return { user: await requireAccess(path) };
  } catch (error) {
    if (error instanceof m.Redirected) return { redirect: error.to };
    throw error;
  }
}

beforeEach(() => {
  vi.clearAllMocks();
  m.familiesOpen.mockResolvedValue(true);
  m.mustRenewDeclarations.mockResolvedValue(false);
  m.feeOwedNow.mockResolvedValue(false);
});

describe("requireAccess and families-open (JAM-709)", () => {
  it.each(["/espace/famille", "/espace/famille/recherche", "/espace/famille/demandes", "/espace/famille/abonnement"])(
    "sends a family on %s to /connexion/familles while closed",
    async (path) => {
      m.familiesOpen.mockResolvedValue(false);
      m.currentUser.mockResolvedValue({ status: "ok", user: user("parent") });
      expect(await outcome(path)).toEqual({ redirect: "/connexion/familles" });
    },
  );

  it("lets a family into her space while open", async () => {
    m.currentUser.mockResolvedValue({ status: "ok", user: user("parent") });
    expect(await outcome("/espace/famille/demandes")).toEqual({ user: user("parent") });
    expect(m.familiesOpen).toHaveBeenCalledTimes(1);
  });

  it("lets a professional into her space while closed, with no flag read", async () => {
    m.familiesOpen.mockResolvedValue(false);
    m.currentUser.mockResolvedValue({ status: "ok", user: user("professionnel") });
    expect(await outcome("/espace/professionnelle")).toEqual({ user: user("professionnel") });
    expect(m.familiesOpen).not.toHaveBeenCalled();
  });
});
