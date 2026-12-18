import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "./route";

/** Spec (JAM-941): without the bearer secret the route answers 404 and reads and sends nothing. */

const { select } = vi.hoisted(() => ({ select: vi.fn() }));
vi.mock("@/db", () => ({ db: { select }, professionalProfiles: {}, users: {} }));
vi.mock("@/lib/email/send", () => ({ sendEmail: vi.fn() }));

const ROUTE = "https://uat.berceo.be/api/cron/relance-inscription";

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("CRON_SECRET", "le-secret-de-uat-1234");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("the sign-up reminder route", () => {
  it("answers 404 without the secret, and reads nothing", async () => {
    expect((await GET(new Request(ROUTE))).status).toBe(404);
    expect((await GET(new Request(ROUTE, { headers: { authorization: "Bearer mauvais" } }))).status).toBe(404);
    expect((await GET(new Request(ROUTE, { headers: { authorization: "le-secret-de-uat-1234" } }))).status).toBe(404);
    expect(select).not.toHaveBeenCalled();
  });
});
