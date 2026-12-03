import * as React from "react"

import { cn } from "@/lib/utils"
import { keepWordsIn } from "@/components/ui/keep-words"

/*
 * The DA's card (Cartes et blocs de contenu): 32 px corners, generous
 * spacing, flat colour, no shadow and no outline. `tone` is the card's own
 * surface: white on sage or pearl (in the signed-in spaces, white on white
 * with a pearl border: `espace-blanc` in globals.css, JAM-647), and sage or taupe where a card carries
 * white text (testimonials, portal zones), as the DA shows (JAM-300). On a
 * coloured card the focus ring turns white so it stays visible.
 */
const cardTones = {
  blanc: "bg-blanc text-taupe",
  taupe: "bg-taupe text-blanc [--ring:var(--blanc)]",
  sauge: "bg-sauge text-blanc [--ring:var(--blanc)]",
} as const

function Card({
  className,
  size = "default",
  tone = "blanc",
  ...props
}: React.ComponentProps<"div"> & {
  size?: "default" | "sm"
  tone?: keyof typeof cardTones
}) {
  return (
    <div
      data-slot="card"
      data-size={size}
      data-tone={tone}
      className={cn(
        "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-carte py-(--card-spacing) text-corps [--card-spacing:--spacing(8)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(5)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-carte *:[img:last-child]:rounded-b-carte",
        cardTones[tone],
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-2 rounded-t-carte px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "font-sans text-h3 font-bold group-data-[size=sm]/card:text-corps",
        className
      )}
      {...props}
    >
      {keepWordsIn(children)}
    </div>
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-legende", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-(--card-spacing)", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center gap-3 rounded-b-carte p-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
