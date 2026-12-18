import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GET, POST } from "./route";

/**
 * Spec (JAM-896): the route answers 401 and sends nothing without the right
 * bearer secret, on GET (Vercel Cron) as on POST (by hand on UAT).
 */

const { sendReminders, isReminderTime } = vi.hoisted(() => ({
  sendReminders: vi.fn(),
  isReminderTime: vi.fn(),
}));
vi.mock("@/lib/gardes/notify", () => ({ sendReminders }));
vi.mock("@/lib/gardes/rules", () => ({ isReminderTime }));

const ROUTE = "https://uat.berceo.be/api/cron/gardes-rappel";

function call(method: "GET" | "POST", authorization?: string) {
  const handler = method === "GET" ? GET : POST;
  return handler(
    new NextRequest(ROUTE, { method, headers: authorization ? { authorization } : {} }),
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("CRON_SECRET", "le-secret-de-uat");
  isReminderTime.mockReturnValue(true);
  sendReminders.mockResolvedValue({ sent: 1 });
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe.each(["GET", "POST"] as const)("the route called with %s", (method) => {
  it("answers 401 and sends nothing without the secret", async () => {
    expect((await call(method)).status).toBe(401);
    expect((await call(method, "Bearer mauvais")).status).toBe(401);
    expect(sendReminders).not.toHaveBeenCalled();
  });

  it("sends with its own origin when the secret matches", async () => {
    const response = await call(method, "Bearer le-secret-de-uat");
    expect(response.status).toBe(200);
    expect(sendReminders).toHaveBeenCalledWith(expect.any(Date), "https://uat.berceo.be");
  });
});
