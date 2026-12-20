import Link from "next/link";

import { LuneIcon, CoeursIcon } from "@/components/berceo-icons";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/vitrine/page-header";
import { VitrineSection } from "@/components/vitrine/section";
import { carteCadeau } from "@/content/carte-cadeau";
import { fill, words } from "@/content/locale";
import { giftCardRecipientOf } from "@/lib/abonnements/gift-cards";

const t = words(carteCadeau);

/** Not indexed: the page Stripe returns the buyer to once the card is paid (JAM-961). */
export const metadata = { title: t.retour.title, robots: { index: false, follow: false } };

export default async function CarteCadeauMerciPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const { session_id } = await searchParams;
  const email = await giftCardRecipientOf(typeof session_id === "string" ? session_id : undefined);
  return (
    <>
      <PageHeader title={t.retour.title} ornaments={[LuneIcon, CoeursIcon]} />
      <VitrineSection>
        <p className="max-w-2xl text-corps break-words text-texte">{email ? fill(t.retour.texteAdresse, { email }) : t.retour.texte}</p>
        <Button asChild className="self-start">
          <Link href="/carte-cadeau">{t.retour.retourCarte}</Link>
        </Button>
      </VitrineSection>
    </>
  );
}
