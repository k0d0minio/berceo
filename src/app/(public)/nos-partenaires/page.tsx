import { notFound } from "next/navigation";

import { CoeursIcon, EnvoiIcon } from "@/components/berceo-icons";
import { ContactForm } from "@/components/contact/contact-form";
import { PageHeader } from "@/components/vitrine/page-header";
import { VitrineSection } from "@/components/vitrine/section";
import { common } from "@/content/common";
import { words } from "@/content/locale";
import { partenaires } from "@/content/partenaires";
import { contactEnabled } from "@/lib/contact/config";
import { sendPartnership } from "@/lib/contact/send";
import { pageMetadata } from "../page-metadata";

const t = words(partenaires);

export const metadata = pageMetadata(t.meta, words(common).pages.partenaires.href);

/* The environment's setting is read on each request, so the page follows it without a new build. */
export const dynamic = "force-dynamic";

/**
 * « Nos partenaires » (JAM-628): the DA's banner, the place of the partners'
 * advertisements (a short line until the first partner arrives), then the
 * brands' form in a white card of 32 px on pearl. The form sends to the
 * address of `CONTACT_EMAIL`, like « Contact ». Where the environment has no
 * address the page is not found, and no link leads to it.
 */
export default function PartenairesPage() {
  if (!contactEnabled()) notFound();

  return (
    <>
      <PageHeader title={t.title} intro={t.intro} ornaments={[CoeursIcon, EnvoiIcon]} />
      <VitrineSection title={t.annonces.titre}>
        <div className="rounded-carte bg-perle px-6 py-12 text-center">
          <p className="text-corps text-taupe">{t.annonces.vide}</p>
        </div>
      </VitrineSection>
      <VitrineSection title={t.formulaire.titre} tone="perle">
        <div className="mx-auto w-full max-w-2xl rounded-carte bg-blanc px-6 py-8 md:px-10 md:py-10">
          <p className="mb-6 text-corps text-taupe">{t.formulaire.intro}</p>
          <ContactForm action={sendPartnership} t={t} brand />
        </div>
      </VitrineSection>
    </>
  );
}
