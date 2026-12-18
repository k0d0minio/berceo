import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/*
 * Spec (JAM-629): a promotion code lowers the four family subscriptions only.
 * The coupon that « Codes promo » makes is limited to their Stripe products,
 * and a coupon whose products cannot be read is not made. The subscription
 * Checkout and the one-night plan's (JAM-961, so a gift card pays it) show the
 * code field: never the gift card purchase's, never the professional's
 * registration fee. A gift card's code (JAM-961) pays its own plan, once.
 * Stripe and the journal are mocked at their module boundary; nothing is sent.
 */

const calls = vi.hoisted(() => ({
  coupons: [] as unknown[],
  promotionCodes: [] as unknown[],
  priceFails: false,
}));

vi.mock("@/lib/paiements/stripe", () => ({
  stripe: () => ({
    promotionCodes: {
      list: async () => ({ data: [] }),
      create: async (params: unknown) => {
        calls.promotionCodes.push(params);
        return { id: "promo_1" };
      },
    },
    prices: {
      retrieve: async (id: string) => {
        if (calls.priceFails) throw new Error("no such price");
        // Two plans share one product, to check the list has no repeats.
        return { id, product: id === "price_premium" ? "prod_serenite" : `prod_${id.slice(6)}` };
      },
    },
    coupons: {
      create: async (params: unknown) => {
        calls.coupons.push(params);
        return { id: "coupon_1" };
      },
      del: async () => ({}),
    },
  }),
}));
vi.mock("@/lib/admin/journal", () => ({ journalInsert: vi.fn(async () => undefined) }));

const { createPromoCode } = await import("./promo-codes");
const { assertOwnProduct, createGiftCardPromotion } = await import("./gift-card-promo");

const admin = { id: "admin-1", name: "Alix Test" } as never;
const draft = { code: "LANCEMENT15", percentOff: 15, amountOffCents: null, expiresAt: null, maxRedemptions: null };
const prices = {
  STRIPE_PRICE_DECOUVERTE: "price_decouverte",
  STRIPE_PRICE_PARENTHESE: "price_parenthese",
  STRIPE_PRICE_SERENITE: "price_serenite",
  STRIPE_PRICE_PREMIUM: "price_premium",
};

beforeEach(() => {
  calls.coupons = [];
  calls.promotionCodes = [];
  calls.priceFails = false;
  for (const [name, value] of Object.entries(prices)) vi.stubEnv(name, value);
  vi.stubEnv("STRIPE_PRICE_UNE_NUIT", "price_une_nuit");
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("a code made on « Codes promo »", () => {
  it("limits its coupon to the products of the four subscriptions", async () => {
    expect(await createPromoCode(draft, admin, new Date())).toEqual({ ok: true, code: "LANCEMENT15" });
    expect(calls.coupons).toHaveLength(1);
    const coupon = calls.coupons[0] as { applies_to: { products: string[] }; percent_off: number };
    expect(coupon.percent_off).toBe(15);
    expect(coupon.applies_to.products).toEqual(["prod_decouverte", "prod_parenthese", "prod_serenite"]);
    expect(coupon.applies_to.products).not.toContain("prod_une_nuit");
  });

  it("is not made when a subscription's product cannot be read", async () => {
    calls.priceFails = true;
    expect(await createPromoCode(draft, admin, new Date())).toEqual({ ok: false, error: "generique" });
    expect(calls.coupons).toHaveLength(0);
    expect(calls.promotionCodes).toHaveLength(0);
  });

  it("is not made when a subscription's price is not set", async () => {
    vi.stubEnv("STRIPE_PRICE_PREMIUM", "");
    expect(await createPromoCode(draft, admin, new Date())).toEqual({ ok: false, error: "generique" });
    expect(calls.coupons).toHaveLength(0);
  });
});

describe("a gift card's code", () => {
  const card = { code: "CADEAU-K7M2QX9HTR", expiresAt: new Date("2027-12-18T23:00:00Z"), sessionId: "cs_test_1" };

  it("pays its own plan only, once, until the card ends", async () => {
    expect(await createGiftCardPromotion({ ...card, plan: "parenthese" })).toBe("promo_1");
    const coupon = calls.coupons[0] as Record<string, unknown>;
    expect(coupon).toMatchObject({
      percent_off: 100,
      duration: "once",
      applies_to: { products: ["prod_parenthese"] },
      max_redemptions: 1,
      redeem_by: Math.floor(card.expiresAt.getTime() / 1000),
    });
    expect(calls.promotionCodes[0]).toMatchObject({
      code: card.code,
      max_redemptions: 1,
      expires_at: Math.floor(card.expiresAt.getTime() / 1000),
    });
  });

  it("pays the one-night plan through that plan's product", async () => {
    await createGiftCardPromotion({ ...card, plan: "une-nuit" });
    expect((calls.coupons[0] as { applies_to: { products: string[] } }).applies_to.products).toEqual(["prod_une_nuit"]);
  });

  it("is refused when the plan's product is the one of another plan", async () => {
    await expect(assertOwnProduct("premium")).rejects.toThrow(/shares its Stripe product/);
    await expect(assertOwnProduct("decouverte")).resolves.toBeUndefined();
  });
});

/** The source of a module, with its comments removed. */
function code(path: string): string {
  return readFileSync(fileURLToPath(new URL(path, import.meta.url)), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
}

describe("the code field on Stripe's Checkout", () => {
  it("is on the subscription Checkout and the one-night plan's only", () => {
    const subscriptions = code("./subscriptions.ts");
    const sessions = subscriptions.split("checkout.sessions.create(").slice(1);
    const withField = sessions.filter((session) => /allow_promotion_codes:\s*true/.test(session.slice(0, 800)));
    expect(withField).toHaveLength(2);
    expect(withField.map((session) => session.slice(0, 800).match(/mode:\s*"(\w+)"/)?.[1]).sort()).toEqual([
      "payment",
      "subscription",
    ]);
    expect(subscriptions.match(/allow_promotion_codes/g)).toHaveLength(2);
  });

  it("is never on the gift card purchase", () => {
    expect(code("./gift-cards.ts")).not.toMatch(/allow_promotion_codes|discounts\s*:/);
  });

  it("is never on the professional's registration fee", () => {
    for (const file of ["../frais-inscription/fees.ts", "../frais-inscription/checkout.ts"]) {
      expect(code(file)).not.toMatch(/allow_promotion_codes|discounts\s*:/);
    }
  });
});
