import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { GiftCardPrices, GiftCardsTable } from "@/components/admin/gift-cards";
import { PromoCodeForm } from "@/components/admin/promo-code-form";
import { PromoCodesTable } from "@/components/admin/promo-codes-table";
import { DocumentIcon } from "@/components/berceo-icons";
import { EmptyState } from "@/components/ui/empty-state";
import { KeepWords } from "@/components/ui/keep-words";
import { admin } from "@/content/admin";
import { words } from "@/content/locale";
import { ADMIN_PROMO_CODES_PATH } from "@/lib/abonnements/paths";
import { giftCardOffers, readGiftCards } from "@/lib/abonnements/gift-cards";
import { listPromoCodes } from "@/lib/abonnements/promo-codes";
import { requireAccess } from "@/lib/auth/guard";

const a = words(admin);

export async function generateMetadata(): Promise<Metadata> {
  await requireAccess(ADMIN_PROMO_CODES_PATH);
  return {
    title: a.codesPromo.titre,
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

/*
 * « Codes promo » (JAM-304, the answer Q3): the form that makes a code, then
 * every code read from Stripe, the active ones first, each with its discount,
 * its end, its uses and « Désactiver ». Stripe keeps the codes; Berceo keeps
 * none, but the gift cards sold (JAM-961) and the price of each plan's card. A 404 to anyone but an admin (D-33).
 */
export default async function CodesPromoPage() {
  const user = await requireAccess(ADMIN_PROMO_CODES_PATH);
  const rows = await listPromoCodes();
  const t = a.codesPromo;
  const now = new Date();
  const [offers, cards] = await Promise.all([
    giftCardOffers(),
    readGiftCards(now).catch((error: unknown) => {
      console.error("[admin] gift cards not read", { error: error instanceof Error ? error.name : typeof error });
      return null;
    }),
  ]);

  return (
    <AdminShell user={user} title={t.titre} current="codesPromo">
      <p className="max-w-2xl text-corps text-taupe">{t.intro}</p>
      <PromoCodeForm />
      {rows === null ? (
        <p role="status" className="text-corps text-taupe">{t.illisible}</p>
      ) : rows.length === 0 ? (
        <EmptyState icon={DocumentIcon} text={t.vide} />
      ) : (
        <PromoCodesTable rows={rows} />
      )}
      <h2 className="font-display text-h3 text-taupe"><KeepWords text={t.cartes.titre} /></h2>
      {cards === null ? (
        <p role="status" className="text-corps text-taupe">{t.cartes.illisible}</p>
      ) : cards.length === 0 ? (
        <EmptyState icon={DocumentIcon} text={t.cartes.vide} />
      ) : (
        <GiftCardsTable cards={cards} />
      )}
      <h2 className="font-display text-h3 text-taupe"><KeepWords text={t.cartes.prixTitre} /></h2>
      <p className="max-w-2xl text-corps text-taupe">{t.cartes.prixIntro}</p>
      <GiftCardPrices offers={offers} />
    </AdminShell>
  );
}
