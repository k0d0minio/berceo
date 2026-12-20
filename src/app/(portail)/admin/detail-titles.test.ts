import { beforeEach, describe, expect, it, vi } from "vitest";

import { formatDate } from "@/lib/demandes/format";

/*
 * Spec (JAM-887, line 2): the tab's title of /admin/dossiers/<id> and
 * /admin/utilisateurs/<id> carries the person's name for an admin only. A
 * signed-out visitor, a parent or a professional gets the 404 before any read,
 * so the title never names anyone. The session, the database and the file are
 * mocked at their module boundary.
 */

const m = vi.hoisted(() => ({
  who: { current: { status: "signed-out" } as unknown },
  select: vi.fn(),
  loadFileById: vi.fn(),
  readBooking: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
  redirect: (to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`);
  },
}));
vi.mock("@/lib/auth/server", () => ({ getAuth: vi.fn() }));
vi.mock("@/lib/auth/current-user", () => ({ currentUser: async () => m.who.current }));
vi.mock("@/db", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/db")>();
  return { ...actual, db: { select: m.select } };
});
vi.mock("@/lib/admin/lists", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/admin/lists")>();
  return { ...actual, readBooking: m.readBooking };
});
vi.mock("@/lib/professionnelle/file", () => ({ loadFileById: m.loadFileById }));

const dossier = await import("./dossiers/[id]/page");
const compte = await import("./utilisateurs/[id]/page");

const id = "3f0c9a52-6f2e-4a8b-9d7e-1c2b3a4d5e6f";
const params = Promise.resolve({ id });
const person = (role: string) => ({ status: "ok", user: { id: `${role}-1`, role, suspendedAt: null } });

/* One `db.select().from().where().limit()` chain answering Alix Martin. */
function answersAlix() {
  const rows = [{ firstName: "Alix", lastName: "Martin" }];
  m.select.mockReturnValue({ from: () => ({ where: () => ({ limit: async () => rows }) }) });
}

beforeEach(() => {
  vi.clearAllMocks();
  m.loadFileById.mockResolvedValue({ profile: { userId: "owner-1" } });
  answersAlix();
});

describe.each([
  ["/admin/dossiers/<id>", dossier.generateMetadata],
  ["/admin/utilisateurs/<id>", compte.generateMetadata],
])("the tab's title of %s", (_path, generateMetadata) => {
  it.each([
    ["a signed-out visitor", { status: "signed-out" }],
    ["a parent", person("parent")],
    ["a professional", person("professionnel")],
  ])("gives %s the 404 and reads no name", async (_name, current) => {
    m.who.current = current;
    await expect(generateMetadata({ params })).rejects.toThrow("NEXT_NOT_FOUND");
    expect(m.select).not.toHaveBeenCalled();
    expect(m.loadFileById).not.toHaveBeenCalled();
  });

  it("names the person for an admin", async () => {
    m.who.current = person("admin");
    const { title } = await generateMetadata({ params });
    expect(title).toContain("Alix Martin");
  });
});

describe("the tab's title of /admin/reservations/<id> (JAM-1014)", () => {
  const reservation = import("./reservations/[id]/page");

  it("names the garde's date, as the page's title does", async () => {
    m.who.current = person("admin");
    m.readBooking.mockResolvedValue({ nightDate: "2026-12-24" });
    const { title } = await (await reservation).generateMetadata({ params });
    expect(title).toContain(formatDate("2026-12-24"));
    expect(title).not.toBe("Réservations");
  });

  it("gives a parent the 404 and reads no booking", async () => {
    m.who.current = person("parent");
    await expect((await reservation).generateMetadata({ params })).rejects.toThrow("NEXT_NOT_FOUND");
    expect(m.readBooking).not.toHaveBeenCalled();
  });
});
