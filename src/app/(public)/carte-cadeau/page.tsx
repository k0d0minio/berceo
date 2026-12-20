import Link from "next/link";

import { CoeursIcon, LuneIcon } from "@/components/berceo-icons";
import { GiftCardForm } from "@/components/abonnements/gift-card-form";
import { PageHeader } from "@/components/vitrine/page-header";
import { VitrineSection } from "@/components/vitrine/section";
import { carteCadeau } from "@/content/carte-cadeau";
import { words } from "@/content/locale";
import { giftCardOffers } from "@/lib/abonnements/gift-cards";
import { pageMetadata } from "../page-metadata";

const t = words(carteCadeau);

export const metadata = pageMetadata(t.meta, "/carte-cadeau");

/* The prices are the founders' (« Codes promo »), read on each request. */
export const dynamic = "force-dynamic";

/**
 * « Carte cadeau » (JAM-961): a visitor picks one of the five plans, writes
 * her name, the recipient's e-mail and a message, and pays the card's price
 * on Stripe. The page names the price of each plan: its value, or the lower
 * price the founders set.
 */
export default async function CarteCadeauPage() {
  const offers = await giftCardOffers();

  return (
    <>
      <PageHeader title={t.title} intro={t.intro} ornaments={[LuneIcon, CoeursIcon]} />
      <VitrineSection title={t.formule.titre}>
        <p className="max-w-xl text-corps text-texte">{t.formule.garde}</p>
        <Link href="/tarifs" className="self-start font-semibold text-texte underline underline-offset-4">
          {t.formule.comparer}
        </Link>
        <GiftCardForm offers={offers} />
      </VitrineSection>
    </>
  );
}
