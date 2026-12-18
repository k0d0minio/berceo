import { afterEach, describe, expect, it, vi } from "vitest";

import { sentryEnvironment } from "@/lib/sentry";

import { GET } from "./route";

const asked = (authorization?: string) =>
  new Request("https://uat.berceo.be/api/sentry-test", {
    headers: authorization ? { authorization } : {},
  });

afterEach(() => vi.unstubAllEnvs());

describe("sentryEnvironment", () => {
  it("reads the Vercel target first, then the Vercel environment", () => {
    expect(sentryEnvironment({ VERCEL_TARGET_ENV: "uat", VERCEL_ENV: "preview" })).toBe("uat");
    expect(sentryEnvironment({ VERCEL_ENV: "production" })).toBe("production");
    expect(sentryEnvironment({})).toBeUndefined();
  });
});

describe("GET /api/sentry-test", () => {
  it("answers 404 without the secret", () => {
    vi.stubEnv("SENTRY_TEST_SECRET", "s3cret");
    vi.stubEnv("VERCEL_TARGET_ENV", "uat");
    expect(GET(asked()).status).toBe(404);
    expect(GET(asked("wrong")).status).toBe(404);
  });

  it("answers 404 in production, even with the secret", () => {
    vi.stubEnv("SENTRY_TEST_SECRET", "s3cret");
    vi.stubEnv("VERCEL_TARGET_ENV", "production");
    expect(GET(asked("s3cret")).status).toBe(404);
  });

  it("answers 404 when no secret is set", () => {
    vi.stubEnv("SENTRY_TEST_SECRET", "");
    vi.stubEnv("VERCEL_TARGET_ENV", "uat");
    expect(GET(asked("")).status).toBe(404);
  });

  it("raises with the secret outside production", () => {
    vi.stubEnv("SENTRY_TEST_SECRET", "s3cret");
    vi.stubEnv("VERCEL_TARGET_ENV", "uat");
    expect(() => GET(asked("s3cret"))).toThrow();
  });
});
