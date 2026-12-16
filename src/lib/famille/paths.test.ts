import { describe, expect, it } from "vitest";

import { profileReturningTo, safeProfileReturn } from "./paths";

const NEW = "/espace/famille/demandes/nouvelle";

describe("profile return address", () => {
  it("carries the request form, with urgente or pour only", () => {
    const url = new URL(profileReturningTo({ urgente: "1", pour: "abc" }), "http://x");
    expect(url.searchParams.get("completer")).toBe("1");
    expect(safeProfileReturn(url.searchParams.get("retour"))).toBe(`${NEW}?urgente=1&pour=abc`);
    expect(safeProfileReturn(new URL(profileReturningTo({}), "http://x").searchParams.get("retour"))).toBe(NEW);
  });

  it("drops other parameters and refuses any other address", () => {
    expect(safeProfileReturn(`${NEW}?x=1&urgente=1`)).toBe(`${NEW}?urgente=1`);
    expect(safeProfileReturn("https://evil.example/")).toBeNull();
    expect(safeProfileReturn("//evil.example/espace/famille/demandes/nouvelle")).toBeNull();
    expect(safeProfileReturn("/espace/famille/profil")).toBeNull();
    expect(safeProfileReturn(null)).toBeNull();
  });
});
