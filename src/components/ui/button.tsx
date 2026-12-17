import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

/*
 * The DA's button (Boutons et actions): one shape, one size, one behaviour on
 * the whole platform; only the colours follow the background it sits on.
 *
 * Capsule, 1 px border, at least 48 px tall, 24–32 px sides, Nunito SemiBold
 * 16 px, never wraps, no shadow. On hover it grows to 1.03 from its centre in
 * 200 ms ease-out, without moving its neighbours; with reduced motion only the
 * colours change. The colours are the DA's table (p. 22–23), as the DA
 * writes them: no dark ink (JAM-300). Text is never sage: taupe on white and
 * butter, white on sage and taupe (JAM-641).
 */
const buttonVariants = cva(
  "inline-flex min-h-12 shrink-0 origin-center items-center justify-center gap-2 rounded-capsule border border-solid px-7 font-sans text-bouton font-semibold whitespace-nowrap select-none transition-[transform,background-color,border-color,color] duration-200 ease-out hover:[transform:scale(1.03)] motion-reduce:hover:[transform:none] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      /** The background the button sits on — the DA's four rows. */
      variant: {
        blanc:
          "border-sauge bg-blanc text-taupe hover:border-sauge hover:bg-sauge hover:text-blanc",
        raye: "border-taupe bg-blanc text-taupe hover:border-beurre hover:bg-beurre hover:text-taupe",
        sauge:
          "border-blanc bg-sauge text-blanc hover:border-beurre hover:bg-beurre hover:text-taupe",
        taupe:
          "border-blanc bg-taupe text-blanc hover:border-beurre hover:bg-beurre hover:text-taupe",
        /** The founders' « refuser » (JAM-300): the DA's confirmation red, on any background. */
        rouge:
          "border-rouge-confirmation bg-rouge-confirmation text-blanc hover:border-rouge-confirmation hover:bg-rouge-confirmation hover:text-blanc",
        /** The confirming answer of a dialog (DA, Couleurs de confirmation): the confirmation green, on any background. */
        vert:
          "border-vert-confirmation bg-vert-confirmation text-blanc hover:border-vert-confirmation hover:bg-vert-confirmation hover:text-blanc",
      },
      size: {
        default: "",
        /** A square capsule for an icon alone (the menu button). */
        icon: "size-12 px-0",
      },
    },
    defaultVariants: {
      variant: "blanc",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "blanc",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
