import Link from "next/link";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/vitrine/page-header";
import { VitrineSection } from "@/components/vitrine/section";
import { common } from "@/content/common";
import { faq } from "@/content/faq";
import { words } from "@/content/locale";
import { pageMetadata } from "../page-metadata";
import { KeepWords } from "@/components/ui/keep-words";

const t = words(faq);
const c = words(common);

export const metadata = pageMetadata(t.meta, c.pages.faq.href);

/**
 * Four groups (H2), each question an H3 with its answer below it, all visible
 * (no accordion) so the page reads, and is indexed, as one text.
 */
export default function FaqPage() {
  return (
    <>
      <PageHeader title={t.title} intro={t.intro} />

      <VitrineSection>
        <nav aria-label={t.sommaire}>
          <h2 className="font-display text-h3">{t.sommaire}</h2>
          <ul className="mt-4 flex flex-col gap-2">
            {t.groups.map((group, index) => (
              <li key={group.title}>
                <a href={`#section-${index + 1}`} className="font-semibold text-texte underline underline-offset-4">
                  {group.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </VitrineSection>

      {t.groups.map((group, index) => (
        <VitrineSection key={group.title} id={`section-${index + 1}`} title={group.title}>
          <div className="grid gap-10 md:grid-cols-2">
            {group.items.map((item) => (
              <div key={item.question} className="flex flex-col gap-3">
                <h3 className="font-sans text-h3 font-bold">
                  <KeepWords text={item.question} />
                </h3>
                <div className="flex flex-col gap-3">
                  <p>
                    {item.answer}
                    {"contactLink" in item ? (
                      <>
                        <Link
                          href={c.nav.contact.href}
                          className="font-semibold text-texte underline underline-offset-4"
                        >
                          {item.contactLink.label}
                        </Link>
                        {item.contactLink.after}
                      </>
                    ) : null}
                  </p>
                  {"link" in item ? (
                    <Link
                      href={
                        c.pages[item.link.page as keyof typeof c.pages].href
                      }
                      className="self-start font-semibold text-texte underline underline-offset-4"
                    >
                      {item.link.label}
                    </Link>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </VitrineSection>
      ))}

      <VitrineSection>
        <Button asChild variant="taupe" className="self-start">
          <Link href={c.pages.inscriptionFamille.href}>
            {c.cta.creerCompteFamille}
          </Link>
        </Button>
      </VitrineSection>
    </>
  );
}
