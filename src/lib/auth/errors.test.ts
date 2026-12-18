import { describe, expect, it } from "vitest";

import { authOutcome } from "./errors";

describe("Neon Auth error codes", () => {
  it("never says which of the e-mail or the password was wrong", () => {
    for (const code of ["INVALID_EMAIL_OR_PASSWORD", "INVALID_PASSWORD", "USER_NOT_FOUND"]) {
      expect(authOutcome({ code })).toBe("identifiants");
    }
  });

  it("reads an existing account and an unverified address", () => {
    expect(authOutcome({ code: "USER_ALREADY_EXISTS" })).toBe("existe");
    expect(authOutcome({ code: "EMAIL_NOT_VERIFIED" })).toBe("nonVerifie");
  });

  it("falls back to the generic message for anything unknown", () => {
    expect(authOutcome({ code: "NETWORK_TIMEOUT" })).toBe("generique");
    expect(authOutcome(null)).toBe("generique");
  });
});

describe("Neon Auth error codes, in any case", () => {
  const EXPECTED: Record<string, string> = {
    INVALID_EMAIL_OR_PASSWORD: "identifiants",
    INVALID_PASSWORD: "identifiants",
    INVALID_EMAIL: "identifiants",
    USER_NOT_FOUND: "identifiants",
    CREDENTIAL_ACCOUNT_NOT_FOUND: "identifiants",
    EMAIL_NOT_VERIFIED: "nonVerifie",
    EMAIL_NOT_CONFIRMED: "nonVerifie",
    USER_ALREADY_EXISTS: "existe",
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "existe",
    INVALID_TOKEN: "lienInvalide",
    TOKEN_EXPIRED: "lienInvalide",
    PASSWORD_TOO_SHORT: "motDePasseCourt",
    PASSWORD_TOO_LONG: "motDePasseLong",
    BANNED_USER: "suspendu",
  };

  for (const [code, outcome] of Object.entries(EXPECTED)) {
    it(`reads ${code} in upper and lower case`, () => {
      expect(authOutcome({ code })).toBe(outcome);
      expect(authOutcome({ code: code.toLowerCase() })).toBe(outcome);
    });
  }

  it("reads email_not_confirmed as an unverified address", () => {
    expect(authOutcome({ code: "email_not_confirmed" })).toBe("nonVerifie");
  });
});
