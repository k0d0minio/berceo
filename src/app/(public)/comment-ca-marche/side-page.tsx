import Link from "next/link";

import {
  CalendrierIcon,
  CoeursIcon,
  DocumentIcon,
  LuneIcon,
  MaisonIcon,
} from "@/components/berceo-icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { KeepWords } from "@/components/ui/keep-words";
import { CommuneFinder } from "@/components/vitrine/commune-finder";
import { PageHeader } from "@/components/vitrine/page-header";
import { PersonaSwitch } from "@/components/vitrine/persona-switch";
import { ReasonGrid } from "@/components/vitrine/reason-grid";
import { VitrineSection } from "@/components/vitrine/section";
import { StepList } from "@/components/vitrine/step-list";
import { accueil } from "@/content/accueil";
import { commentCaMarche } from "@/content/comment-ca-marche";
import { common } from "@/content/common";
import { words } from "@/content/locale";

const t = words(commentCaMarche);
const home = words(accueil);
const c = words(common);

/**
 * Each side's page address and the one sign-up button it ends with: the
 * family's filled, the professional's outlined, as on the home page's doors.
 */
export const sides = {
  familles: {
    href: c.pages.commentCaMarche.href,
    cta: {
      label: c.cta.creerCompteFamille,
      href: c.pages.inscriptionFamille.href,
      suite: c.cta.creerCompteFamilleSuite as string | undefined,
    },
  },
  professionnelles: {
    href: c.pages.commentCaMarcheProfessionnelles.href,
    cta: {
      label: c.cta.rejoindreReseau,
      href: c.pages.inscriptionProfessionnelle.href,
      suite: undefined as string | undefined,
    },
  },
} as const;

type Side = keyof typeof sides;

/** One of Surya's icons for each step of a side, at the DA's service size (JAM-327). */
const stepIcons = {
  familles: [DocumentIcon, CoeursIcon, LuneIcon],
  professionnelles: [DocumentIcon, CalendrierIcon, MaisonIcon],
} as const;

/**
 * One side of « Comment ça marche »: the DA's banner with the switch, the three
 * steps of that side, what Berceo guarantees (no insurance line, D-8), then
 * that side's sign-up button. The family's side closes the guarantees with
 * the charter the professionals accept (charte-cote-parents).
 */
export function SidePage({ side }: { side: Side }) {
  const page = t[side];
  return (
    <>
      <PageHeader
        title={page.title}
        intro={page.intro}
        nav={
          <PersonaSwitch
            label={t.switch.label}
            current={sides[side].href}
            sides={[
              { label: t.switch.parents, href: sides.familles.href },
              { label: t.switch.professionnelles, href: sides.professionnelles.href },
            ]}
          />
        }
      />

      <VitrineSection title={page.stepsTitle}>
        <StepList steps={page.steps} icons={stepIcons[side]} />
        {side === "familles" ? (
          <>
            <h3 id="recherche-commune" className="font-display text-h3 text-balance">
              <KeepWords text={home.etapes.recherche.title} />
            </h3>
            <CommuneFinder aria-labelledby="recherche-commune" />
          </>
        ) : null}
      </VitrineSection>

      <VitrineSection title={t.garanties.title} tone="sauge">
        <ReasonGrid items={side === "familles" ? t.garanties.items : t.garanties.itemsProfessionnelles} />
        {side === "familles" ? (
          <Button asChild variant="sauge" className="self-start">
            <Link href={c.pages.charte.href}>{t.garanties.charte}</Link>
          </Button>
        ) : null}
      </VitrineSection>

      <VitrineSection className="pt-6 md:pt-8">
        <Card tone="taupe" className="items-start gap-5 px-6 md:px-16 md:py-12">
          <h2 className="font-display text-h2 text-balance">
            <KeepWords text={page.appel.title} />
          </h2>
          <p className="max-w-4xl">{page.appel.text}</p>
          <Button asChild variant="taupe">
            <Link href={sides[side].cta.href}>{sides[side].cta.label}</Link>
          </Button>
          {sides[side].cta.suite && <p className="-mt-3 text-legende">{sides[side].cta.suite}</p>}
        </Card>
        {side === "familles" ? (
          <Link
            href={sides.professionnelles.cta.href}
            className="self-start rounded-md font-semibold underline underline-offset-4"
          >
            {sides.professionnelles.cta.label}
          </Link>
        ) : null}
      </VitrineSection>
    </>
  );
}
