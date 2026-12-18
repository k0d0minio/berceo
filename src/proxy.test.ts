import { NextRequest, NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const middleware = vi.fn();
vi.mock("@/lib/auth/server", () => ({
  getAuth: () => ({ middleware: () => middleware }),
}));

import proxy, { config } from "./proxy";

const toSignIn = () =>
  NextResponse.redirect(new URL("/connexion", "https://example.test"));

describe("proxy matcher", () => {
  it("covers /espace and the sign-in pages that read the session", () => {
    expect(config.matcher).toEqual([
      "/espace/:path*",
      "/connexion",
      "/connexion/code",
      "/connexion/pause",
    ]);
  });
});

describe("proxy", () => {
  beforeEach(() => middleware.mockReset());

  it("does not redirect a signed-out visitor away from /connexion", async () => {
    middleware.mockResolvedValue(toSignIn());
    for (const path of ["/connexion", "/connexion/code", "/connexion/pause"]) {
      const res = await proxy(new NextRequest(`https://example.test${path}`));
      expect(res.headers.get("location")).toBeNull();
    }
  });

  it("keeps the refreshed session cookie on /connexion", async () => {
    const refreshed = NextResponse.next();
    refreshed.cookies.set("session", "fresh");
    middleware.mockResolvedValue(refreshed);
    const res = await proxy(new NextRequest("https://example.test/connexion"));
    expect(res).toBe(refreshed);
  });

  it("still sends a signed-out visitor from /espace to sign-in with ?retour=", async () => {
    middleware.mockResolvedValue(toSignIn());
    const res = await proxy(new NextRequest("https://example.test/espace/famille?a=1"));
    const location = new URL(res.headers.get("location")!);
    expect(location.pathname).toBe("/connexion");
    expect(location.searchParams.get("retour")).toBe("/espace/famille?a=1");
  });
});
