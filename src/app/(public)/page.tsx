import Link from "next/link";

import {
  BiberonIcon,
  CoeursIcon,
  DocumentIcon,
  LuneIcon,
  MaisonIcon,
} from "@/components/berceo-icons";
import { BerceoWordmark } from "@/components/berceo-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StripedSection } from "@/components/ui/striped-section";
import { TranslucentBlock } from "@/components/ui/translucent-block";
import { Photo } from "@/components/vitrine/photo";
import { ReasonGrid } from "@/components/vitrine/reason-grid";
import { VitrineSection } from "@/components/vitrine/section";
import { CommuneFinder } from "@/components/vitrine/commune-finder";
import { StepList } from "@/components/vitrine/step-list";
import { accueil } from "@/content/accueil";
import { common } from "@/content/common";
import { words } from "@/content/locale";
import { photos } from "@/content/photos";
import { pageMetadata } from "./page-metadata";
import { KeepWords } from "@/components/ui/keep-words";

const t = words(accueil);
const c = words(common);
const p = words(photos);

export const metadata = pageMetadata(t.meta, "/");

/**
 * The home page, to the DA's deck (JAM-327) in Surya's order (JAM-822): the
 * visitor recognises herself, sees who watches over the baby, how it works,
 * is reassured, then acts. The hero is slide 19: the photograph across the
 * page, the header lying on it (HeaderFrame), the white logotype, and on the
 * photograph the H1, its sentence, the button, the two ways in and the trust
 * proof, all in the first screen. Then the translucent card of slide 20 on a
 * photograph, the block of slide 15, the three steps, why Berceo, the
 * family's call to action and the professionals' band. The striped block and
 * the taupe cards share the site's column, so their edges line up (JAM-639).
 * Signing in is the header's « Mon compte » icon.
 */
export default function AccueilPage() {
  return (
    <>
      {/* Slide 19: the photograph, the logotype and the first block on it. The crop keeps the fist and the mouth in frame. */}
      <section className="relative isolate flex w-full flex-col items-center overflow-hidden px-4 pt-24 pb-10 text-center text-blanc [--ring:var(--blanc)] md:min-h-[40rem] md:justify-center md:pb-16">
        <Photo
          photo={p.bebeEndormi}
          preload
          sizes="100vw"
          className="absolute inset-0 -z-10 h-full rounded-none object-[30%_50%]"
        />
        <BerceoWordmark
          role="img"
          aria-label={t.hero.logo}
          className="w-56 text-blanc md:w-80"
        />
        <div className="mt-6 flex max-w-2xl flex-col items-center gap-4 text-shadow-md md:mt-8 md:gap-5">
          <h1 className="font-display text-h3 text-balance">
            <KeepWords text={t.premier.title} />
          </h1>
          <p className="text-pretty">{t.hero.text}</p>
          <div className="flex flex-col items-center gap-2">
            <Button asChild variant="sauge">
              <Link href={c.pages.inscriptionFamille.href}>
                {t.premier.bouton}
              </Link>
            </Button>
            <p className="text-legende">{c.cta.creerCompteFamilleSuite}</p>
          </div>
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-2">
            <li>
              <Link
                href={c.pages.inscriptionFamille.href}
                className="rounded-md font-semibold underline underline-offset-4"
              >
                {t.hero.entrees.parent}
              </Link>
            </li>
            <li>
              <Link
                href={c.pages.inscriptionProfessionnelle.href}
                className="rounded-md font-semibold underline underline-offset-4"
              >
                {t.hero.entrees.professionnelle}
              </Link>
            </li>
          </ul>
          <p className="flex items-center gap-2 font-semibold">
            <DocumentIcon aria-hidden className="size-7" />
            {t.hero.preuve}
          </p>
        </div>
      </section>

      {/* Slide 20: the translucent card on a photograph, with three functional icons. */}
      <section className="relative isolate w-full overflow-hidden">
        <Photo
          photo={p.mainsPieds}
          sizes="100vw"
          className="absolute inset-0 -z-10 h-full rounded-none"
        />
        <div className="mx-auto flex max-w-6xl justify-end px-4 py-16 md:px-8 md:py-28">
          <TranslucentBlock className="max-w-md gap-5 text-[color-mix(in_srgb,var(--texte)_90%,black)]">
            <h2 className="font-sans text-h3 font-bold tracking-wide text-balance uppercase">
              <KeepWords text={t.dormir.title} />
            </h2>
            <p>{t.dormir.text}</p>
            <div className="flex justify-around pt-2">
              <MaisonIcon className="size-10" />
              <LuneIcon className="size-10" />
              <BiberonIcon className="size-10" />
            </div>
          </TranslucentBlock>
        </div>
      </section>

      {/* Slide 15: the wide taupe block. */}
      <VitrineSection>
        <Card tone="taupe" className="items-start gap-5 px-6 md:px-16 md:py-12">
          <h2 className="font-display text-h2 text-balance max-md:text-[1.625rem]">
            <KeepWords text={t.moonies.title} />
          </h2>
          <p className="max-w-4xl">{t.moonies.text}</p>
          <Button asChild variant="taupe">
            <Link href={c.pages.commentCaMarche.href}>{t.moonies.bouton}</Link>
          </Button>
        </Card>
      </VitrineSection>

      <VitrineSection title={t.etapes.title}>
        <StepList
          steps={t.etapes.steps}
          icons={[DocumentIcon, CoeursIcon, LuneIcon]}
        />
        <ul className="flex flex-col gap-3 sm:flex-row sm:gap-8">
          <li>
            <Link
              href={c.pages.commentCaMarche.href}
              className="font-semibold text-taupe underline underline-offset-4"
            >
              {t.etapes.liens.commentCaMarche}
            </Link>
          </li>
          <li>
            <Link
              href={c.pages.tarifs.href}
              className="font-semibold text-taupe underline underline-offset-4"
            >
              {t.etapes.liens.tarifs}
            </Link>
          </li>
        </ul>
      </VitrineSection>

      <VitrineSection>
        <CommuneFinder />
      </VitrineSection>

      <VitrineSection title={t.pourquoi.title} tone="sauge">
        <ReasonGrid items={t.pourquoi.reasons} />
      </VitrineSection>

      {/* The family's call to action, its own block (JAM-822). Not striped: the professionals' band after it is, and two striped blocks never follow each other. Its words come in JAM-823. */}
      <VitrineSection>
        <Card tone="taupe" className="items-start gap-5 px-6 md:px-16 md:py-12">
          <Button asChild variant="taupe">
            <Link href={c.pages.inscriptionFamille.href}>
              {c.cta.creerCompteFamille}
            </Link>
          </Button>
          <p className="text-legende">{c.cta.creerCompteFamilleSuite}</p>
        </Card>
      </VitrineSection>

      <StripedSection>
        {/* Below md this heading sets at 26 px: at 32 px its shortest two-line split needs 380 px, and a 390 px phone's block gives 310 (blocs-accueil D-20, JAM-639). */}
        <h2 className="font-display text-h2 text-balance max-md:text-[1.625rem]">
          <KeepWords text={t.professionnelles.title} />
        </h2>
        <p className="max-w-2xl">{t.professionnelles.text}</p>
        <Button asChild variant="taupe">
          <Link href={c.pages.inscriptionProfessionnelle.href}>
            {c.cta.rejoindreReseau}
          </Link>
        </Button>
      </StripedSection>
    </>
  );
}
