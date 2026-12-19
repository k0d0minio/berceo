/** The Sentry environment name: `uat`, `production` or `preview`, from the Vercel target (UAT is a custom Vercel environment). */
export function sentryEnvironment(env: Record<string, string | undefined> = process.env): string | undefined {
  const target = env.VERCEL_TARGET_ENV ?? env.VERCEL_ENV;
  return target || undefined;
}

/**
 * What no runtime sends: no user, cookie, header or request body (the v11 SDK's
 * `dataCollection` replaces `sendDefaultPii`, which it no longer types).
 */
export const noPersonalData: { userInfo: false; cookies: false; httpHeaders: false; httpBodies: [] } = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
} ;

/** The options every Sentry runtime shares: no DSN, no SDK; no personal data, no traces. */
export function sentryOptions() {
  return {
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    environment: sentryEnvironment(),
    release: process.env.VERCEL_GIT_COMMIT_SHA,
    dataCollection: noPersonalData,
    tracesSampleRate: 0,
  };
}
