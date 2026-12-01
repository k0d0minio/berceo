import "server-only";

import { redirect } from "next/navigation";

import type { User } from "@/db";
import { siteOrigin } from "@/lib/site-origin";

import { startFee, type FeeStartResult } from "./fees";
import { FEE_PATH } from "./paths";

/**
 * Opens the fee's Checkout (JAM-630) and sends the professional there, or
 * back to her home with the notice of a refusal. Never returns.
 */
export async function redirectToFeeCheckout(user: User): Promise<never> {
  let result: FeeStartResult;
  try {
    result = await startFee({ user, siteUrl: await siteOrigin(), now: new Date() });
  } catch (error) {
    console.error("[frais-inscription] checkout not opened", {
      userId: user.id,
      error: error instanceof Error ? error.name : typeof error,
    });
    redirect(`${FEE_PATH}?frais=erreur`);
  }

  if (result.kind === "stripe") redirect(result.url);
  redirect(`${FEE_PATH}?frais=${result.kind}`);
}
