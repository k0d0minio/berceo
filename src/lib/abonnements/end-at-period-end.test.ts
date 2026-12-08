import { beforeEach, describe, expect, it, vi } from "vitest";

/*
 * Spec (JAM-655): before her own pause or deletion, a family's open
 * subscription Checkout is closed (expired at Stripe); one paid in the
 * meantime stops renewing like any other, and a Stripe failure stops the act.
 * Stripe and the database are mocked at their module boundary; nothing is sent.
 */

const m = vi.hoisted(() => ({
  // Each awaited query takes the next result, in the order the code awaits them.
  results: [] as unknown[][],
  expire: vi.fn(async (_id: string): Promise<unknown> => ({})),
  sessionRetrieve: vi.fn(async (_id: string, _options?: unknown): Promise<unknown> => ({})),
  subscriptionRetrieve: vi.fn(async (_id: string): Promise<unknown> => ({})),
  subscriptionUpdate: vi.fn(async (_id: string, _params: unknown): Promise<unknown> => ({})),
}));

vi.mock("@/lib/paiements/stripe", () => ({
  stripe: () => ({
    checkout: { sessions: { expire: m.expire, retrieve: m.sessionRetrieve } },
    subscriptions: { retrieve: m.subscriptionRetrieve, update: m.subscriptionUpdate },
  }),
}));

vi.mock("@/db", async () => {
  const schema = await vi.importActual<typeof import("@/db/schema")>("@/db/schema");
  const chain = (): unknown => {
    const query: Record<string, unknown> = {};
    for (const name of ["from", "where", "orderBy", "limit", "set", "returning"]) query[name] = () => query;
    query.then = (resolve: (rows: unknown[]) => unknown, reject: (error: unknown) => unknown) =>
      Promise.resolve(m.results.shift() ?? []).then(resolve, reject);
    return query;
  };
  return { ...schema, db: { select: chain, update: chain } };
});

vi.mock("./notify", () => ({ notifyGracePeriod: vi.fn(async () => undefined) }));

const { endAtPeriodEnd } = await import("./subscriptions");

const now = new Date("2026-12-08T10:00:00Z");
const pending = {
  id: "7d0c6f7e-3b9a-4f1e-9a43-1c2d3e4f5a6b",
  userId: "family-1",
  status: "en_attente",
  plan: "decouverte",
  stripeCheckoutSessionId: "cs_test_open1",
  stripeSubscriptionId: null,
  stripeCustomerId: "cus_1",
  amountDiscount: null,
};
const running = { ...pending, status: "active", stripeSubscriptionId: "sub_1", amountDiscount: 0 };
const stripeSubscription = {
  id: "sub_1",
  status: "active",
  customer: "cus_1",
  cancel_at: null,
  cancel_at_period_end: true,
  ended_at: null,
  metadata: { subscription_row_id: pending.id },
  items: { data: [{ current_period_end: 1_800_000_000, price: { id: "price_decouverte" } }] },
};

beforeEach(() => {
  vi.clearAllMocks();
  m.results = [];
  m.subscriptionRetrieve.mockResolvedValue(stripeSubscription);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("endAtPeriodEnd", () => {
  it("expires the open Checkout of an en_attente row without a subscription, and is true", async () => {
    m.results = [[pending], []];
    expect(await endAtPeriodEnd("family-1", now)).toBe(true);
    expect(m.expire).toHaveBeenCalledWith("cs_test_open1");
    expect(m.subscriptionUpdate).not.toHaveBeenCalled();
  });

  it("sets cancel_at_period_end on the subscription of a Checkout paid in the meantime", async () => {
    m.expire.mockRejectedValueOnce(new Error("checkout already complete"));
    m.sessionRetrieve.mockResolvedValue({ status: "complete", mode: "subscription", subscription: "sub_1" });
    m.results = [
      [pending], // the live row
      [pending], // the row of the session
      [], // no row has the subscription yet
      [pending], // the row named in its metadata
      [running], // the synced row
      [running], // the live row, read again
      [running], // the sync after the end is set: the row of the subscription
      [running], // the synced row
    ];
    expect(await endAtPeriodEnd("family-1", now)).toBe(true);
    expect(m.subscriptionUpdate).toHaveBeenCalledWith("sub_1", { cancel_at_period_end: true });
  });

  it("is false when Stripe fails to close the Checkout", async () => {
    m.expire.mockRejectedValueOnce(new Error("stripe down"));
    m.sessionRetrieve.mockRejectedValueOnce(new Error("stripe down"));
    m.results = [[pending]];
    expect(await endAtPeriodEnd("family-1", now)).toBe(false);
    expect(m.subscriptionUpdate).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalled();
  });

  it("sets cancel_at_period_end on a row that has a subscription", async () => {
    m.results = [[running], [running], [running]];
    expect(await endAtPeriodEnd("family-1", now)).toBe(true);
    expect(m.expire).not.toHaveBeenCalled();
    expect(m.subscriptionUpdate).toHaveBeenCalledWith("sub_1", { cancel_at_period_end: true });
  });
});
