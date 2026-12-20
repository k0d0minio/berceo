import { beforeEach, describe, expect, it, vi } from "vitest";

/*
 * Spec (JAM-961, line 2): a paid gift card Checkout makes one code and one
 * e-mail, whatever the number of times Stripe sends the event. The database is
 * one row in memory, Stripe, the code's making and the mail are mocked at
 * their module boundary; nothing is sent.
 */

const world = vi.hoisted(() => ({
  row: null as Record<string, unknown> | null,
  session: {} as Record<string, unknown>,
  promotions: 0,
  emails: [] as { to: string; key: string | undefined; text: string }[],
  sendFails: false,
}));

vi.mock("@/db", async () => {
  const schema = await vi.importActual<typeof import("@/db/schema")>("@/db/schema");
  const db = {
    insert: () => ({
      values: (values: Record<string, unknown>) => ({
        onConflictDoNothing: async () => {
          world.row ??= { id: "card-1", stripePromotionCodeId: null, emailSentAt: null, ...values };
        },
      }),
    }),
    select: () => ({ from: () => ({ where: () => ({ limit: async () => (world.row ? [world.row] : []) }) }) }),
    update: () => ({
      set: (values: Record<string, unknown>) => ({
        where: () => {
          const claim = world.row && !(values.emailSentAt && world.row.emailSentAt);
          const run = async () => {
            if (claim && world.row) Object.assign(world.row, values);
          };
          return Object.assign(run(), { returning: async () => (claim ? [{ id: "card-1" }] : []) });
        },
      }),
    }),
  };
  return { ...schema, db };
});
vi.mock("@/lib/paiements/stripe", () => ({
  stripe: () => ({ checkout: { sessions: { retrieve: async () => world.session } } }),
}));
vi.mock("./gift-card-promo", () => ({
  createGiftCardPromotion: vi.fn(async () => {
    world.promotions += 1;
    return "promo_1";
  }),
  assertOwnProduct: vi.fn(),
  giftCardRedeemed: vi.fn(),
}));
vi.mock("@/lib/email/send", () => ({
  sendEmail: vi.fn(async (to: string, email: { text: string }, key?: string) => {
    if (world.sendFails) throw new Error("Resend refused");
    world.emails.push({ to, key, text: email.text });
  }),
}));

const { confirmGiftCardCheckout } = await import("./gift-cards");

const paid = {
  mode: "payment",
  status: "complete",
  payment_status: "paid",
  amount_total: 5990,
  customer_details: { email: "acheteuse@example.com" },
  metadata: {
    kind: "carte_cadeau",
    plan: "parenthese",
    buyer_name: "Julie Martin",
    recipient_email: "amie@example.com",
    message: "Bon repos !",
  },
};
const now = new Date("2026-12-18T10:00:00Z");

beforeEach(() => {
  world.row = null;
  world.promotions = 0;
  world.emails = [];
  world.sendFails = false;
  world.session = paid;
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("a paid gift card Checkout", () => {
  it("makes one code and one e-mail, however often the event comes", async () => {
    for (let i = 0; i < 3; i += 1) {
      expect(await confirmGiftCardCheckout("cs_test_a1", "https://uat.berceo.be", now)).toBe("faite");
    }
    expect(world.promotions).toBe(1);
    expect(world.emails).toHaveLength(2);
    expect(world.emails[0].to).toBe("amie@example.com");
    expect(world.emails[0].text).toContain(String(world.row?.code));
    expect(world.emails[0].text).toMatch(/^Bonjour,/);
    expect(world.emails[0].text).toContain("https://uat.berceo.be/inscription-famille");
    expect(world.emails[0].text).not.toContain(`inscription-famille?`);
    expect(world.emails[1].to).toBe("acheteuse@example.com");
    expect(world.emails[1].text).toMatch(/^Bonjour Julie Martin/);
    expect(world.emails[1].text).toContain("amie@example.com");
    expect(world.emails[1].text).toContain("Parenthèse");
    expect(world.emails[1].text).toContain("/2027");
    expect(world.emails[1].text).not.toContain(String(world.row?.code));
  });

  it("finishes the e-mail on the retry when the send failed, with no second code", async () => {
    world.sendFails = true;
    await expect(confirmGiftCardCheckout("cs_test_a1", "https://uat.berceo.be", now)).rejects.toThrow();
    world.sendFails = false;
    expect(await confirmGiftCardCheckout("cs_test_a1", "https://uat.berceo.be", now)).toBe("faite");
    expect(world.promotions).toBe(1);
    expect(world.emails.map((e) => e.to)).toEqual(["amie@example.com", "acheteuse@example.com"]);
  });

  it("sends only the recipient's e-mail when the buyer has none", async () => {
    world.session = { ...paid, customer_details: { email: null } };
    await confirmGiftCardCheckout("cs_test_a1", "https://uat.berceo.be", now);
    expect(world.emails.map((e) => e.to)).toEqual(["amie@example.com"]);
  });

  it("makes nothing while the payment is not paid, or for another kind of Checkout", async () => {
    world.session = { ...paid, payment_status: "unpaid" };
    expect(await confirmGiftCardCheckout("cs_test_a1", "https://uat.berceo.be", now)).toBe("enCours");
    world.session = { ...paid, metadata: { kind: "une_nuit" } };
    expect(await confirmGiftCardCheckout("cs_test_a1", "https://uat.berceo.be", now)).toBe("inconnue");
    expect(world.row).toBeNull();
    expect(world.emails).toHaveLength(0);
  });
});
