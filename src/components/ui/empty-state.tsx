import * as React from "react"

import type { IconComponent } from "@/components/berceo-icons"
import { cn } from "@/lib/utils"
import { KeepWords } from "@/components/ui/keep-words"

/*
 * An empty list or a page with nothing to show yet (JAM-327): a taupe block
 * of 32 px, white, with `texte` ink (taupe on white is below AA, JAM-1004)
 * and one of Surya's illustrative icons in sage. The icon is decoration. `children` holds the way out: a button of the `taupe` variant.
 */
function EmptyState({
  icon: Icon,
  title,
  text,
  children,
  className,
}: {
  icon: IconComponent
  title?: string
  text: string
  children?: React.ReactNode
  className?: string
}) {
  return (
    <section
      data-slot="empty-state"
      className={cn(
        "flex max-w-2xl items-start gap-5 rounded-carte bg-blanc px-6 py-6 text-texte md:px-8 md:py-8",
        className
      )}
    >
      <Icon aria-hidden className="size-16 shrink-0 text-icone max-sm:hidden" />
      <div className="flex min-w-0 flex-col items-start gap-3 [&_[data-slot=button]]:bg-encre-sauge [&_[data-slot=button]]:text-blanc [&_[data-slot=button]:hover]:bg-beurre [&_[data-slot=button]:hover]:text-texte">
        {title ? <h2 className="text-h3 font-bold text-balance"><KeepWords text={title} /></h2> : null}
        <p className="text-corps">{text}</p>
        {children}
      </div>
    </section>
  )
}

export { EmptyState }
