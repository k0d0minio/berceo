import { beforeEach, describe, expect, it, vi } from "vitest";

/*
 * Spec (JAM-933): the publish action. A published request goes to its page
 * with `?publiee=1`; a family with no subscription is sent back to the new
 * request page and nothing is written. The guard, the subscription gate and
 * the write are mocked at their module boundary.
 */

const m = vi.hoisted(() => {
  class Redirected extends Error {
    constructor(readonly to: string) {
      super(`redirect ${to}`);
    }
  }
  return {
    Redirected,
    requireAccess: vi.fn(),
    familyMayNow: vi.fn(),
    publishRequest: vi.fn(),
  };
});

vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new m.Redirected(to);
  },
  notFound: () => {
    throw new Error("not found");
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/server", () => ({ after: vi.fn() }));
vi.mock("@/lib/auth/guard", () => ({ requireAccess: m.requireAccess }));
vi.mock("@/lib/abonnements/subscriptions", () => ({ familyMayNow: m.familyMayNow }));
vi.mock("@/lib/demandes/requests", () => ({
  publishRequest: m.publishRequest,
  logWriteError: vi.fn(),
  UUID: /^[0-9a-f-]{36}$/i,
}));
vi.mock("@/lib/site-origin", () => ({ siteOrigin: vi.fn() }));
vi.mock("@/lib/demandes/notify", () => ({ notifyUrgentRequest: vi.fn() }));
vi.mock("@/lib/reservations/answers", () => ({ answersEver: vi.fn(), republishRequest: vi.fn() }));
vi.mock("@/lib/reservations/bookings", () => ({ bookAnswer: vi.fn(), bookSeries: vi.fn() }));
vi.mock("@/lib/reservations/notify", () => ({
  notifyBooking: vi.fn(),
  notifyDeclined: vi.fn(),
  notifyPriority: vi.fn(),
  notifySeriesBooking: vi.fn(),
  notifySeriesPriority: vi.fn(),
}));
vi.mock("@/lib/reservations/republish-series", () => ({ republishSeries: vi.fn() }));
vi.mock("@/lib/reservations/profiles", () => ({ publicProfile: vi.fn() }));

const { publishRequestAction } = await import("./actions");

const REQUEST_ID = "6f1c2d3e-4a5b-4c6d-8e7f-0123456789ab";

/** The first night the normal form offers: the day after tomorrow, in Brussels. */
function nightAfterTomorrow(): string {
  const date = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

function publishForm(): FormData {
  const form = new FormData();
  form.set("nature", "ponctuelle");
  form.set("date", nightAfterTomorrow());
  form.set("heure", "20:00");
  form.set("heuresSupplementaires", "0");
  form.set("ageValeur", "8");
  form.set("ageUnite", "semaines");
  form.append("alimentation", "lait_infantile");
  form.set("commune", "1000|Bruxelles");
  form.set("rue", "Rue de la Loi");
  form.set("numero", "16");
  form.set("motif", "baxter-story");
  form.set("confirmation", "oui");
  return form;
}

/** Where the action redirected, or its returned state when it did not. */
async function outcome<T>(action: Promise<T>): Promise<{ redirect: string } | { state: T }> {
  try {
    return { state: await action };
  } catch (error) {
    if (error instanceof m.Redirected) return { redirect: error.to };
    throw error;
  }
}

beforeEach(() => {
  vi.clearAllMocks();
  m.requireAccess.mockResolvedValue({ id: "user-1" });
  m.familyMayNow.mockResolvedValue(true);
  m.publishRequest.mockResolvedValue({ ok: true, id: REQUEST_ID });
});

describe("publishing a request", () => {
  it("publishes a valid request and goes to its page with ?publiee=1", async () => {
    const result = await outcome(publishRequestAction({}, publishForm()));

    expect(result).toEqual({ redirect: `/espace/famille/demandes/${REQUEST_ID}?publiee=1` });
    expect(m.publishRequest).toHaveBeenCalledTimes(1);
  });

  it("refuses a family with no subscription and writes nothing", async () => {
    m.familyMayNow.mockResolvedValue(false);

    const result = await outcome(publishRequestAction({}, publishForm()));

    expect(result).toEqual({ redirect: "/espace/famille/demandes/nouvelle" });
    expect(m.familyMayNow).toHaveBeenCalledWith("user-1", "publier", expect.any(Date));
    expect(m.publishRequest).not.toHaveBeenCalled();
  });
});
