import { beforeEach, describe, expect, it, vi } from "vitest";
import { NEW_DECLARATIONS_PATH } from "@/lib/professionnelle/paths";
import { withReturn } from "./routing";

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
    declarationsGrace: vi.fn<(userId: string, pathname: string) => Promise<boolean>>(async () => false),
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
vi.mock("@/lib/professionnelle/declarations", () => ({
  mustRenewDeclarations: m.mustRenewDeclarations,
  declarationsGrace: m.declarationsGrace,
}));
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
  m.declarationsGrace.mockResolvedValue(false);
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

describe("requireAccess and the garde of the next 24 hours", () => {
  const GARDE = "/espace/professionnelle/gardes/7c1f0e2a-3b4d-4e5f-8a9b-0c1d2e3f4a5b";
  const CONVERSATION = "/espace/professionnelle/messages/1a2b3c4d-5e6f-4a8b-9c0d-1e2f3a4b5c6d";

  beforeEach(() => {
    m.currentUser.mockResolvedValue({ status: "ok", user: user("professionnel") });
    m.mustRenewDeclarations.mockResolvedValue(true);
    // Her one garde of the next 24 hours and its conversation: the helper says yes for these two paths only.
    m.declarationsGrace.mockImplementation(async (_userId, pathname) => pathname === GARDE || pathname === CONVERSATION);
  });

  it.each([GARDE, CONVERSATION])("lets her into %s while she owes the declarations", async (path) => {
    expect(await outcome(path)).toEqual({ user: user("professionnel") });
    expect(m.declarationsGrace).toHaveBeenCalledWith("u-professionnel", path);
  });

  it("reads the grace on the pathname, not on the query", async () => {
    expect(await outcome(`${GARDE}?annulee=1`)).toEqual({ user: user("professionnel") });
    expect(m.declarationsGrace).toHaveBeenCalledWith("u-professionnel", GARDE);
  });

  it.each([
    "/espace/professionnelle/demandes",
    "/espace/professionnelle/gardes",
    "/espace/professionnelle/disponibilites",
    "/espace/professionnelle/profil",
    "/espace/professionnelle/gardes/another-booking",
  ])("still sends her from %s to the declarations", async (path) => {
    expect(await outcome(path)).toEqual({ redirect: withReturn(NEW_DECLARATIONS_PATH, path) });
  });

  it("sends her from her garde to the declarations when the helper says it is not hers or not within 24 hours", async () => {
    m.declarationsGrace.mockResolvedValue(false);
    expect(await outcome(GARDE)).toEqual({ redirect: withReturn(NEW_DECLARATIONS_PATH, GARDE) });
  });

  it("asks nothing of the grace when she owes no declarations", async () => {
    m.mustRenewDeclarations.mockResolvedValue(false);
    expect(await outcome("/espace/professionnelle/demandes")).toEqual({ user: user("professionnel") });
    expect(m.declarationsGrace).not.toHaveBeenCalled();
  });
});
