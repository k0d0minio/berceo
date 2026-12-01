import { describe, expect, it } from "vitest";

import { mayActOnOwnAccount, ownActError } from "./rules";

/* Written from JAM-651's spec: a family and a professional act on their own account; a founder never does here. */

describe("who acts on her own account", () => {
  it("lets a family and a professional act, never a founder", () => {
    expect(mayActOnOwnAccount("parent")).toBe(true);
    expect(mayActOnOwnAccount("professionnel")).toBe(true);
    expect(mayActOnOwnAccount("admin")).toBe(false);
  });

  it("says a founder's refusal in the holder's words", () => {
    expect(ownActError("gardesAVenir")).toBe("gardesAVenir");
    expect(ownActError("nomDifferent")).toBe("nomDifferent");
    expect(ownActError("dejaSuspendu")).toBe("generique");
    expect(ownActError("introuvable")).toBe("generique");
  });
});
