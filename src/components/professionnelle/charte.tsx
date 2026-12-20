import { charte } from "@/content/charte"
import { words } from "@/content/locale"
import { KeepWords } from "@/components/ui/keep-words"

type Heading = "h1" | "h2" | "h3" | "h4"

/** The id of the charter's title inside the declarations form, which names its card. */
const CHARTER_TITLE_ID = "charte-titre"

/*
 * « Charte des professionnelles Berceo » in full, from src/content/charte.ts:
 * « Notre engagement », the 17 numbered sections and « L'engagement Berceo ».
 * `level` is the rank of its title: 1 on `/charte-des-professionnelles`, 2
 * inside step 4 and the page of the new declarations, under the page's own
 * title. Every heading below follows from it. `hideTitle` leaves the title
 * to the page's own banner (the public page, JAM-327).
 */
function Charte({ level, id, hideTitle = false }: { level: 1 | 2; id?: string; hideTitle?: boolean }) {
  const t = words(charte)
  const Title = `h${level}` as Heading
  const Section = `h${level + 1}` as Heading
  const Value = `h${level + 2}` as Heading

  return (
    <div className="flex flex-col gap-8 text-corps text-taupe">
      {hideTitle ? null : (
        <Title id={id} className={`font-display ${level === 1 ? "text-h1" : "text-[length:min(2rem,calc((100vw-6rem)/11.5))] leading-[1.15] md:text-h2"} text-balance text-taupe`}>
          <KeepWords text={t.title} />
        </Title>
      )}

      {hideTitle ? (
        <nav id="sommaire" aria-label={t.sommaire} className="flex flex-col gap-3">
          <h2 className="font-display text-h3"><KeepWords text={t.sommaire} /></h2>
          <ol className="flex flex-col gap-1">
            {t.sections.map((section, i) => (
              <li key={section.title}>
                <a href={`#section-${i + 1}`} className="font-semibold underline underline-offset-4">
                  {i + 1}. {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}

      <section className="flex flex-col gap-3">
        <Section className="text-h3 font-bold text-taupe">{t.intro.title}</Section>
        {t.intro.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </section>

      {t.sections.map((section, i) => {
        // Some sections have no list, or nothing after it: the catalogue holds those as empty.
        const liste: readonly string[] = section.liste
        const apres: readonly string[] = section.apres
        return (
          <section key={section.title} id={hideTitle ? `section-${i + 1}` : undefined} className="flex flex-col gap-3">
            <Section className="text-h3 font-bold text-taupe">
              {i + 1}. {section.title}
            </Section>
            {section.avant.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {liste.length > 0 ? (
              <ul className="flex list-disc flex-col gap-1 pl-6">
                {liste.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
            {apres.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {hideTitle ? (
              <a href="#sommaire" className="self-start font-semibold underline underline-offset-4">
                {t.retourSommaire}
              </a>
            ) : null}
          </section>
        )
      })}

      <section className="flex flex-col gap-3">
        <Section className="text-h3 font-bold text-taupe">{t.engagement.title}</Section>
        {t.engagement.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {t.engagement.valeurs.map((value) => (
          <div key={value.name} className="flex flex-col gap-1">
            <Value className="text-h3 font-bold text-taupe">{value.name}</Value>
            <p>{value.text}</p>
          </div>
        ))}
        <p>{t.engagement.closing}</p>
      </section>
    </div>
  )
}

export { CHARTER_TITLE_ID, Charte }
