import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";

import { requireAccess } from "@/lib/auth/guard";
import { SPACES } from "@/lib/auth/routing";
import { confirmFeeCheckout, feeOwner, type FeeConfirmResult } from "@/lib/frais-inscription/fees";
import { FEE_PATH, FEE_RETURN_PATH } from "@/lib/frais-inscription/paths";

/*
 * Where Stripe sends the professional once she paid her registration fee
 * (JAM-630, `success_url`). The session is read from Stripe, never trusted
 * from the URL, and the row synced here if the webhook has not done it yet
 * (previews never get the webhook). Only her own Checkout: another
 * professional's session, like an unknown one, is not found.
 */

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const sessionId = new URL(request.url).searchParams.get("session_id") ?? "";
  const user = await requireAccess(`${FEE_RETURN_PATH}?session_id=${encodeURIComponent(sessionId)}`);
  const owner = await feeOwner(sessionId);
  if (!owner || owner.userId !== user.id) notFound();

  let result: FeeConfirmResult;
  try {
    result = await confirmFeeCheckout(sessionId, new Date());
  } catch (error) {
    // Stripe holds the payment: the webhook's retry or a later visit syncs it.
    console.error("[frais-inscription] return page could not sync", {
      userId: user.id,
      error: error instanceof Error ? error.name : typeof error,
    });
    result = { kind: "enCours" };
  }

  revalidatePath(SPACES.professionnel, "layout");
  const notice = result.kind === "inconnue" ? "erreur" : result.kind === "nonPayee" ? "abandonne" : result.kind;
  const again = result.kind === "enCours" ? `&session_id=${encodeURIComponent(sessionId)}` : "";
  redirect(`${FEE_PATH}?frais=${notice}${again}`);
}
