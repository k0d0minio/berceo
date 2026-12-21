import { beforeAll, describe, expect, it } from "vitest";

/**
 * Spec (JAM-1005): the grace for a garde of the next 24 hours is asked of two
 * pages only, her garde page and a conversation page. Any other path answers
 * no before a single read.
 */

beforeAll(() => {
  process.env.DATABASE_URL ??= "postgresql://test:test@localhost/test";
});

const USER = "4c9e1f3d-5a6b-4c8d-0e2f-3a4b5c6d7e83";

describe("declarationsGrace on paths it never opens", () => {
  it.each([
    "/espace/professionnelle/demandes",
    "/espace/professionnelle/disponibilites",
    "/espace/professionnelle/gardes",
    "/espace/professionnelle/gardes/",
    "/espace/professionnelle/gardes/7c1f0e2a-3b4d-4e5f-8a9b-0c1d2e3f4a5b/avis",
    "/espace/professionnelle/messages",
    "/espace/professionnelle/profil",
  ])("says no for %s", async (path) => {
    const { declarationsGrace } = await import("./declarations");
    expect(await declarationsGrace(USER, path)).toBe(false);
  });
});
