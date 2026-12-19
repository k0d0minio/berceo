import { sentryEnvironment } from "@/lib/sentry";

/*
 * Raises a server error to prove Sentry receives it. Never in production, and
 * only for a request whose Authorization header is SENTRY_TEST_SECRET; every
 * other request gets a 404.
 */
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const secret = process.env.SENTRY_TEST_SECRET;
  if (
    !secret ||
    sentryEnvironment() === "production" ||
    request.headers.get("authorization") !== secret
  ) {
    return new Response(null, { status: 404 });
  }
  throw new Error("Sentry test error");
}
