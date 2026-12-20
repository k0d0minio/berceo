"use server";

import { startGiftCard } from "@/lib/abonnements/gift-cards";
import { parseGiftCardForm, type GiftCardFormError, type GiftCardFormInput } from "@/lib/abonnements/gift-card-rules";
import { siteOrigin } from "@/lib/site-origin";

/*
 * « Carte cadeau » (JAM-961): opens the Stripe Checkout of one card. Public:
 * any visitor may buy. The form is read again here with `parseGiftCardForm`,
 * whatever the page showed, and the price is the server's (`giftCardOffers`),
 * never one the form sent.
 */
export async function startGiftCardAction(
  input: GiftCardFormInput,
): Promise<{ ok: true; url: string } | { ok: false; errors: GiftCardFormError[]; generique: boolean }> {
  const parsed = parseGiftCardForm({
    plan: String(input?.plan ?? ""),
    buyerName: String(input?.buyerName ?? ""),
    recipientEmail: String(input?.recipientEmail ?? ""),
    message: String(input?.message ?? ""),
  });
  if (!parsed.ok) return { ok: false, errors: parsed.errors, generique: false };

  const result = await startGiftCard(parsed.draft, await siteOrigin(), new Date());
  return result.kind === "stripe" ? { ok: true, url: result.url } : { ok: false, errors: [], generique: true };
}
