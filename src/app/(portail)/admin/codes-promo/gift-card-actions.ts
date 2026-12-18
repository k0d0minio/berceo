"use server";

import { revalidatePath } from "next/cache";

import { ADMIN_PROMO_CODES_PATH } from "@/lib/abonnements/paths";
import { giftCardOffers, setGiftCardPrice } from "@/lib/abonnements/gift-cards";
import { parseGiftCardPrice } from "@/lib/abonnements/gift-card-rules";
import { isSignupChoice } from "@/lib/abonnements/rules";
import { currentUser } from "@/lib/auth/current-user";

/*
 * The price of a plan's gift card (JAM-961). The role is checked here at
 * runtime, as in `./actions.ts`: a server action is reachable by anyone who
 * can post to it. The price is read again with `parseGiftCardPrice`.
 */
export async function setGiftCardPriceAction(
  plan: string,
  price: string,
): Promise<{ ok: true } | { ok: false; error: "prix" | "generique" }> {
  const who = await currentUser();
  if (who.status !== "ok" || who.user.role !== "admin") {
    console.error("[admin] gift card price action refused: not an admin", { status: who.status });
    return { ok: false, error: "generique" };
  }
  const choice = String(plan);
  if (!isSignupChoice(choice)) return { ok: false, error: "generique" };

  try {
    const offer = (await giftCardOffers()).find((o) => o.plan === choice);
    if (!offer) return { ok: false, error: "generique" };
    const parsed = parseGiftCardPrice(String(price ?? ""), offer.valueCents);
    if (!parsed.ok) return { ok: false, error: "prix" };
    await setGiftCardPrice(choice, parsed.priceCents);
  } catch (error) {
    console.error("[admin] gift card price not saved", { error: error instanceof Error ? error.name : typeof error });
    return { ok: false, error: "generique" };
  }
  revalidatePath(ADMIN_PROMO_CODES_PATH);
  revalidatePath("/carte-cadeau");
  return { ok: true };
}
