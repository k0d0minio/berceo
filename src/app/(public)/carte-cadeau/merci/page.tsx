import Link from "next/link";

import { LuneIcon, CoeursIcon } from "@/components/berceo-icons";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/vitrine/page-header";
import { VitrineSection } from "@/components/vitrine/section";
import { carteCadeau } from "@/content/carte-cadeau";
import { fill, words } from "@/content/locale";
import { formatCents } from "@/lib/abonnements/format";
import { giftCardPurchaseOf } from "@/lib/abonnements/gift-cards";

const t = words(carteCadeau);

/** Not indexed: the page Stripe returns the buyer to once the card is paid (JAM-961). */
export const metadata = { title: t.retour.title, robots: { index: false, follow: false } };

export default async function CarteCadeauMerciPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const { session_id } = await searchParams;
  const purchase = await giftCardPurchaseOf(typeof session_id === "string" ? session_id : undefined);
  const email = purchase?.email ?? null;
  const montant = purchase?.amountCents != null ? formatCents(purchase.amountCents) : null;
  const formule = purchase?.formule ?? null;
  const detail =
    formule && montant
      ? fill(t.retour.formuleMontant, { formule, montant })
      : formule
        ? fill(t.retour.formuleSeule, { formule })
        : montant
          ? fill(t.retour.montantSeul, { montant })
          : null;
  return (
    <>
      <PageHeader title={t.retour.title} ornaments={[LuneIcon, CoeursIcon]} />
      <VitrineSection>
        <p className="max-w-2xl text-corps break-words text-texte">{email ? fill(t.retour.texteAdresse, { email }) : t.retour.texte}</p>
        {detail ? <p className="max-w-2xl text-corps break-words text-texte">{detail}</p> : null}
        <p className="max-w-2xl text-corps text-texte">
          {t.retour.emailAbsent}
          <Link href="/contact" className="font-semibold underline underline-offset-4">
            {t.retour.emailAbsentLien}
          </Link>
          .
        </p>
        <Button asChild className="self-start">
          <Link href="/carte-cadeau">{t.retour.retourCarte}</Link>
        </Button>
      </VitrineSection>
    </>
  );
}
