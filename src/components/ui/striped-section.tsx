import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Motif rayé (DA, Couleurs p. 18): a full-width white and taupe section with
 * one solid block in front. Text never sits on the stripes: the section only
 * renders its children inside that block, the plain taupe block the DA
 * prefers, with white text (JAM-300). A translucent block is never placed
 * here, and two striped sections never follow each other.
 *
 * The block's text is aligned left, heading and button with it: the DA
 * never centres more than three lines, and a paragraph held to its 60 to 75
 * characters a line runs past three here (blocs-accueil D-19), so a long
 * paragraph in the block carries its own measure (max-w-2xl).
 *
 * The block fills the site's content column: max-w-6xl with the gutters of
 * every other band (px-4, md:px-8). So its edges line up with the taupe card
 * of a VitrineSection, the header and the footer at each width (JAM-639).
 * Inside a column that has its own gutters, `innerClassName` drops them.
 *
 * `ornament` is one of Surya's illustrative icons, butter yellow, at the
 * block's bottom right as on the deck's slides 19 and 26 (JAM-327). It is
 * decoration: it shows from md up only, where the block has room for it
 * beside the button.
 *
 * `tone` is the block's colour. The default is the taupe above. "sauge" is
 * the DA's sage block, for the one band that must stand apart from the
 * family blocks: its text is the dark sage ink, never white (white on sage
 * fails AA, src/app/contrast.test.ts).
 */
function StripedSection({
  className,
  blockClassName,
  innerClassName,
  ornament,
  tone = "taupe",
  children,
  ...props
}: React.ComponentProps<"section"> & {
  blockClassName?: string
  innerClassName?: string
  ornament?: React.ReactNode
  tone?: "taupe" | "sauge"
}) {
  return (
    <section
      data-slot="striped-section"
      className={cn(
        "motif-raye w-full py-16 md:py-24",
        className
      )}
      {...props}
    >
      <div className={cn("mx-auto max-w-6xl px-4 md:px-8", innerClassName)}>
        <div
          data-slot="striped-section-block"
          className={cn(
            "relative flex flex-col items-start gap-6 rounded-carte p-6 md:p-12",
            tone === "sauge"
              ? "bg-sauge text-encre-sauge [--ring:var(--encre-sauge)]"
              : "bg-taupe text-blanc [--ring:var(--blanc)]",
            blockClassName
          )}
        >
          {children}
          {ornament ? (
            <span
              aria-hidden
              className="pointer-events-none absolute right-8 bottom-8 text-beurre max-md:hidden [&>svg]:size-20"
            >
              {ornament}
            </span>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export { StripedSection }
