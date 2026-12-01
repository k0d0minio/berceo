"use server";

import { requireAccess } from "@/lib/auth/guard";
import { redirectToFeeCheckout } from "@/lib/frais-inscription/checkout";
import { FEE_PATH } from "@/lib/frais-inscription/paths";

/*
 * « Payer les frais d'inscription » (JAM-630): the fee's Checkout for the
 * session user, never one the form names. Nothing opens here: the payment
 * does, when Stripe reports it.
 */
export async function startFeeAction(): Promise<void> {
  const user = await requireAccess(FEE_PATH);
  await redirectToFeeCheckout(user);
}
