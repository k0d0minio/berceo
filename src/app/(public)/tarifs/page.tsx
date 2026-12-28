import Link from "next/link";

import { CoeursIcon, LuneIcon } from "@/components/berceo-icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/vitrine/page-header";
import { VitrineSection } from "@/components/vitrine/section";
import { abonnements } from "@/content/abonnements";
import { common } from "@/content/common";
import { words } from "@/content/locale";
import { tarifs } from "@/content/tarifs";
import { monthlyLine, planWords } from "@/lib/abonnements/format";
import { NIGHT_PASS_CHOICE, PLANS, POPULAR_PLAN } from "@/lib/abonnements/rules";
import { pageMetadata } from "../page-metadata";

const t = words(tarifs);
const a = words(abonnements);
const c = words(common);

export const metadata = pageMetadata(t.meta, c.pages.tarifs.href);

/**
 * The one-night plan first (feedback round 2, JAM-304), then the four family
 * subscriptions in the devis' order, each longer than a month with its price
 * per month (JAM-581), then the professional's
 * night rate from 130 €, paid to her directly (feedback round 1, D-1). No
 * service fee: the subscriptions are enough (JAM-623). Three cards to a row at
 * most: five in one row are too narrow for a price at the H2 size (JAM-461).
 * The 3-month plan carries « Le plus populaire » (JAM-627).
 */
export default function TarifsPage() {
  const cards = [
    { ...a.uneNuit, value: NIGHT_PASS_CHOICE as string, parMois: null, populaire: false },
    ...PLANS.map((plan) => ({
      ...planWords(plan),
      value: plan as string,
      parMois: monthlyLine(plan),
      populaire: plan === POPULAR_PLAN,
    })),
  ];
  const blocks = [{ title: t.tarif.title, paragraphs: t.tarif.paragraphs }];

  return (
    <>
      <PageHeader
        title={t.title}
        intro={t.intro}
        ornaments={[LuneIcon, CoeursIcon]}
      />

      <VitrineSection title={t.abonnements.title}>
        <div className="flex max-w-(--mesure) flex-col gap-4 text-texte">
          {t.abonnements.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((plan) => (
            <li key={plan.name} className="relative">
              {plan.populaire ? (
                <p className="absolute -top-3 left-8 w-fit rounded-full bg-beurre px-3 py-1 text-legende font-semibold text-texte">
                  {a.populaire}
                </p>
              ) : null}
              <Card tone="sauge" className="h-full">
                <CardHeader>
                  <h3 className="text-h3 font-bold">
                    {plan.name}
                  </h3>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-2">
                  <p>{plan.duree}</p>
                  <p className="font-display text-h2 whitespace-nowrap">
                    {plan.prix}
                  </p>
                  {plan.parMois ? <p>{plan.parMois}</p> : null}
                  <Button
                    asChild
                    variant="blanc"
                    className="mt-auto self-start border-blanc bg-encre-sauge text-blanc hover:border-beurre hover:bg-beurre hover:text-encre-sauge focus-visible:border-beurre focus-visible:bg-beurre focus-visible:text-encre-sauge"
                  >
                    <Link href={`${c.pages.inscriptionFamille.href}?formule=${plan.value}`}>
                      {a.choisirCetteFormule}
                      <span className="sr-only"> {plan.name}</span>
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>

        <div className="grid max-w-(--mesure) gap-6">
          {blocks.map((block) => (
            <Card key={block.title} tone="sauge">
              <CardHeader>
                <h2 className="text-h3 font-bold">
                  {block.title}
                </h2>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {block.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
          <div className="flex flex-col items-start gap-2">
            <Button asChild variant="blanc">
              <Link href={c.pages.inscriptionFamille.href}>
                {c.cta.creerCompteFamille}
              </Link>
            </Button>
          </div>
        </div>
      </VitrineSection>
    </>
  );
}
