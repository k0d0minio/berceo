import * as React from "react"

import { cn } from "@/lib/utils"
import { KeepWords, hasLongWord } from "@/components/ui/keep-words"

/*
 * One band of a vitrine page: full width, on one of the DA's surfaces, with
 * its content held to the site's width and an optional H2: taupe on white,
 * white on the sage band (JAM-641). The sage band's body text lives in white
 * cards. There is no pearl band: a section is white, sage or striped
 * (JAM-641).
 */
const tones = {
  blanc: { band: "bg-blanc", heading: "text-texte" },
  sauge: { band: "bg-sauge", heading: "text-blanc" },
} as const

type Tone = keyof typeof tones

function VitrineSection({
  title,
  tone = "blanc",
  className,
  children,
  ...props
}: React.ComponentProps<"section"> & { title?: string; tone?: Tone }) {
  return (
    <section className={cn("w-full", tones[tone].band)} {...props}>
      <div
        className={cn(
          "mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14 md:px-8 md:py-20",
          className
        )}
      >
        {title ? (
          <h2 className={cn("font-display", hasLongWord(title) ? "text-h2-long" : "text-h2", tones[tone].heading)}>
            <KeepWords text={title} />
          </h2>
        ) : null}
        {children}
      </div>
    </section>
  )
}

export { VitrineSection }
