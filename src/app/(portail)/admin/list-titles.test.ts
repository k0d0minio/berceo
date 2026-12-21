import { beforeEach, describe, expect, it, vi } from "vitest";

/*
 * Spec (JAM-1019, line 2): the tab's title of an /admin list page is its own
 * for an admin only. A signed-out visitor, a parent or a professional gets the
 * 404 before any title, so the HTML never names an admin tool. The session is
 * mocked at its module boundary.
 */

const m = vi.hoisted(() => ({ who: { current: { status: "signed-out" } as unknown } }));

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

const pages = {
  "/admin": await import("./page"),
  "/admin/abonnements": await import("./abonnements/page"),
  "/admin/avis": await import("./avis/page"),
  "/admin/codes-promo": await import("./codes-promo/page"),
  "/admin/communes": await import("./communes/page"),
  "/admin/demandes": await import("./demandes/page"),
  "/admin/dossiers": await import("./dossiers/page"),
  "/admin/journal": await import("./journal/page"),
  "/admin/paiements": await import("./paiements/page"),
  "/admin/reglages": await import("./reglages/page"),
  "/admin/reservations": await import("./reservations/page"),
  "/admin/signalements": await import("./signalements/page"),
  "/admin/utilisateurs": await import("./utilisateurs/page"),
};

const person = (role: string) => ({ status: "ok", user: { id: `${role}-1`, role, suspendedAt: null } });

beforeEach(() => {
  m.who.current = { status: "signed-out" };
});

describe.each(Object.entries(pages))("the tab's title of %s", (_path, page) => {
  it.each([
    ["a signed-out visitor", { status: "signed-out" }],
    ["a parent", person("parent")],
    ["a professional", person("professionnel")],
  ])("gives %s the 404 and no title", async (_name, current) => {
    m.who.current = current;
    await expect(page.generateMetadata()).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("gives an admin the page's title", async () => {
    m.who.current = person("admin");
    const { title } = await page.generateMetadata();
    expect(title).toBeTruthy();
  });
});
