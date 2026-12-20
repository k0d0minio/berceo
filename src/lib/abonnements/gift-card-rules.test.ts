import { describe, expect, it } from "vitest";

import {
  GIFT_CARD_CODE_PREFIX,
  giftCardCode,
  giftCardExpiry,
  giftCardState,
  parseGiftCardForm,
  parseGiftCardPrice,
} from "./gift-card-rules";

/* Spec (JAM-961): the gift card's form, code, validity, state and price. */

const form = { plan: "decouverte", buyerName: "Julie", recipientEmail: "amie@example.com", message: "Bon repos" };

describe("the purchase form", () => {
  it("accepts the five plans and refuses anything else", () => {
    for (const plan of ["une-nuit", "decouverte", "parenthese", "serenite", "premium"]) {
      expect(parseGiftCardForm({ ...form, plan }).ok).toBe(true);
    }
    expect(parseGiftCardForm({ ...form, plan: "gratuit" })).toEqual({ ok: false, errors: ["formule"] });
  });

  it("holds the name, the e-mail and the message to their limits", () => {
    expect(parseGiftCardForm({ ...form, buyerName: " " })).toEqual({ ok: false, errors: ["nom"] });
    expect(parseGiftCardForm({ ...form, buyerName: "a".repeat(81) })).toEqual({ ok: false, errors: ["nom"] });
    expect(parseGiftCardForm({ ...form, recipientEmail: "pas une adresse" })).toEqual({ ok: false, errors: ["email"] });
    expect(parseGiftCardForm({ ...form, message: "a".repeat(301) })).toEqual({ ok: false, errors: ["message"] });
    expect(parseGiftCardForm({ ...form, message: "" }).ok).toBe(true);
  });

  it("gives every error together when there is no formula and no name", () => {
    expect(parseGiftCardForm({ ...form, plan: "", buyerName: "" })).toEqual({ ok: false, errors: ["formule", "nom"] });
  });
});

describe("the code and its end", () => {
  it("is uppercase with the prefix, and not the same twice", () => {
    const a = giftCardCode(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
    expect(a).toMatch(new RegExp(`^${GIFT_CARD_CODE_PREFIX}[A-Z2-9]{10}$`));
    expect(giftCardCode(new Uint8Array([9, 8, 7, 6, 5, 4, 3, 2, 1, 0]))).not.toBe(a);
  });

  it("ends when the Brussels day twelve months later ends", () => {
    expect(giftCardExpiry(new Date("2026-12-18T10:00:00Z")).toISOString()).toBe("2027-12-18T23:00:00.000Z");
    expect(giftCardExpiry(new Date("2027-02-28T10:00:00Z")).toISOString()).toBe("2028-02-28T23:00:00.000Z");
    expect(giftCardExpiry(new Date("2028-02-29T10:00:00Z")).toISOString()).toBe("2029-02-28T23:00:00.000Z");
  });
});

describe("the state and the price", () => {
  const expiresAt = new Date("2027-01-01T00:00:00Z");
  it("reads used first, then expired, then unused", () => {
    expect(giftCardState({ redeemed: true, expiresAt }, new Date("2028-01-01"))).toBe("utilisee");
    expect(giftCardState({ redeemed: false, expiresAt }, new Date("2028-01-01"))).toBe("expiree");
    expect(giftCardState({ redeemed: false, expiresAt }, new Date("2026-12-18"))).toBe("non_utilisee");
  });

  it("takes a price from 0,50 € to the plan's own, and empty for the plan's own", () => {
    expect(parseGiftCardPrice("19,90", 2490)).toEqual({ ok: true, priceCents: 1990 });
    expect(parseGiftCardPrice("", 2490)).toEqual({ ok: true, priceCents: null });
    expect(parseGiftCardPrice("24,90", 2490)).toEqual({ ok: true, priceCents: null });
    expect(parseGiftCardPrice("30", 2490)).toEqual({ ok: false });
    expect(parseGiftCardPrice("0,20", 2490)).toEqual({ ok: false });
    expect(parseGiftCardPrice("abc", 2490)).toEqual({ ok: false });
  });
});
