import type { NextRequest } from "next/server";

import { sendEndEmails } from "@/lib/abonnements/end-emails";
import { isCronRequest } from "@/lib/cron";

/*
 * The e-mails at the end of a subscription and of a one-night plan (JAM-631).
 * Called every hour by .github/workflows/fin-formules.yml on UAT and on
 * production (Vercel Cron never runs on the `uat` environment); each end is
 * claimed once, so a second call sends nothing more.
 * Refused without `CRON_SECRET` as a bearer token (the digest's secret, D-68),
 * and when no secret of at least 16 characters is set (`src/lib/cron.ts`, D-153).
 */
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const headers = { "Cache-Control": "no-store" };
  if (!isCronRequest(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return Response.json({ error: "unauthorised" }, { status: 401, headers });
  }

  try {
    const outcome = await sendEndEmails(new Date(), request.nextUrl.origin);
    return Response.json(outcome, { headers });
  } catch (error) {
    console.error("[abonnements] end e-mails failed", {
      error: error instanceof Error ? error.name : typeof error,
    });
    return Response.json({ error: "end e-mails failed" }, { status: 500, headers });
  }
}
