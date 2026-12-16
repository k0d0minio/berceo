import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Spec (JAM-857, line 5): in production `/design-system` and
 * `/design-system/portail` answer 404 through `notFound()`; on UAT and
 * previews they render.
 */

const site = vi.hoisted(() => ({ indexable: false }));

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

vi.mock("@/app/site", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/app/site")>();
  return {
    ...actual,
    get isIndexable() {
      return site.indexable;
    },
  };
});

const pages = {
  "/design-system": () => import("./(public)/design-system/page"),
  "/design-system/portail": () => import("./(portail)/design-system/portail/page"),
};

describe.each(Object.entries(pages))("%s", (_path, load) => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls notFound() in production", async () => {
    site.indexable = true;
    const { notFound } = await import("next/navigation");
    const { default: Page } = await load();
    expect(() => Page()).toThrow("NEXT_NOT_FOUND");
    expect(notFound).toHaveBeenCalledOnce();
  });

  it("renders outside production", async () => {
    site.indexable = false;
    const { notFound } = await import("next/navigation");
    const { default: Page } = await load();
    expect(Page()).toBeTruthy();
    expect(notFound).not.toHaveBeenCalled();
  });
});
