"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Dialog as DialogPrimitive } from "radix-ui"
import { MenuIcon, MenuLinesIcon, XIcon } from "@/components/icons"

import { BerceoLogomark } from "@/components/berceo-logo"
import { LinkPending } from "@/components/shell/link-pending"
import { Button } from "@/components/ui/button"

/*
 * The navigation below the md breakpoint, shared by the public header and the
 * portal shell: a menu button (three white lines on the sage band, a capsule
 * on white) opens a white panel over a pearl veil.
 * Radix keeps focus inside the panel, Escape closes it, focus returns to the
 * button. Following a link closes the panel. A link's count shows beside it
 * and, added up, on the menu button.
 */

/** A link; `badge` is a count beside it (the unread conversations), hidden at zero. */
type MenuLink = {
  label: string
  href: string
  badge?: { count: number; label: string }
  /** On this page the link is shown unavailable: greyed, not a link. */
  unavailableOn?: string
}

/** The count beside a link: butter yellow, like the other marks; its words for screen readers. */
function Badge({ count, label }: { count: number; label: string }) {
  return (
    <span className="inline-flex min-w-6 items-center justify-center rounded-capsule bg-beurre px-2 font-sans text-legende font-semibold text-texte">
      <span aria-hidden>{count}</span>
      <span className="sr-only">{label}</span>
    </span>
  )
}

/** Whether a link is the open page: the path equals it or lies under it; a home link only when equal. */
function isCurrent(pathname: string, href: string, exact: boolean) {
  return pathname === href || (!exact && pathname.startsWith(`${href}/`))
}

/** The desktop bar's links, marking the open page (a client piece: the shells stay on the server). */
function NavLinks({
  links,
  home,
  variant,
}: {
  links: readonly MenuLink[]
  /** The space's own home: matched exactly, like `/`. */
  home?: string
  /** The sage band's pills, or the public header's underlined links. */
  variant: "portal" | "public"
}) {
  const pathname = usePathname()
  return (
    <>
      {links.map((link) => {
        const current = isCurrent(pathname, link.href, link.href === "/" || link.href === home)
        if (link.unavailableOn === pathname) {
          return (
            <li key={link.href}>
              <span
                aria-disabled="true"
                className="flex cursor-not-allowed items-center gap-2 rounded-capsule px-2 py-2 font-display text-nav whitespace-nowrap opacity-50"
              >
                {link.label}
              </span>
            </li>
          )
        }
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={current ? "page" : undefined}
              className={
                variant === "portal"
                  ? `flex items-center gap-2 rounded-capsule px-2 py-2 font-display text-nav whitespace-nowrap transition-colors duration-200 ease-out hover:bg-beurre hover:text-texte${current ? " bg-beurre text-texte" : ""}`
                  : `rounded-md font-display text-nav whitespace-nowrap underline-offset-8 hover:underline${current ? " underline" : ""}`
              }
            >
              {link.label}
              {link.badge && link.badge.count > 0 ? <Badge {...link.badge} /> : null}
              <LinkPending />
            </Link>
          </li>
        )
      })}
    </>
  )
}

function MobileMenu({
  links,
  home,
  labels,
  actions = [],
  variant = "blanc",
}: {
  links: readonly MenuLink[]
  /** The space's own home: matched exactly, like `/`. */
  home?: string
  labels: { open: string; close: string; title: string; nav: string }
  /** Capsule buttons under the links (the account entries). */
  actions?: readonly MenuLink[]
  /** The background the menu button sits on: white, or the sage band and the home's photograph. */
  variant?: "blanc" | "sauge"
}) {
  const [open, setOpen] = React.useState(false)
  const pathname = usePathname()
  const badges = links.flatMap((link) => (link.badge && link.badge.count > 0 ? [link.badge] : []))
  const total = badges.reduce((sum, badge) => sum + badge.count, 0)
  const ariaLabel = [labels.open, ...badges.map((badge) => badge.label)].join(", ")
  const count =
    total > 0 ? (
      <span
        aria-hidden
        className="absolute -top-1 -right-1 inline-flex min-w-5 items-center justify-center rounded-capsule bg-beurre px-1.5 font-sans text-legende font-semibold text-texte"
      >
        {total}
      </span>
    ) : null

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        {variant === "sauge" ? (
          /*
           * On the sage band and the home's photograph: the three white lines
           * alone, no border and no fill, like the account icon beside them
           * (JAM-657, the client's request; J, 2026-12-03).
           */
          <button
            type="button"
            aria-label={ariaLabel}
            className="relative inline-flex size-12 shrink-0 items-center justify-center rounded-capsule text-blanc transition-transform duration-200 ease-out hover:[transform:scale(1.03)] motion-reduce:hover:[transform:none]"
          >
            <MenuLinesIcon aria-hidden className="size-7" />
            {count}
          </button>
        ) : (
          <Button size="icon" variant={variant} aria-label={ariaLabel} className="relative">
            <MenuIcon aria-hidden />
            {count}
          </Button>
        )}
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 voile-perle" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-x-4 top-4 z-50 flex max-h-[calc(100dvh-2rem)] flex-col gap-6 overflow-y-auto rounded-carte bg-blanc p-6 text-texte"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* The logomark of the mobile navigation (DA, JAM-300). */}
              <BerceoLogomark className="h-10 w-auto text-icone" />
              <DialogPrimitive.Title className="font-display text-nav text-texte">
                {labels.title}
              </DialogPrimitive.Title>
            </div>
            <DialogPrimitive.Close asChild>
              <Button size="icon" aria-label={labels.close}>
                <XIcon aria-hidden />
              </Button>
            </DialogPrimitive.Close>
          </div>
          <nav aria-label={labels.nav}>
            <ul className="flex flex-col gap-1">
              {links.map((link) => {
                const current = isCurrent(pathname, link.href, link.href === "/" || link.href === home)
                if (link.unavailableOn === pathname) {
                  return (
                    <li key={link.href}>
                      <span
                        aria-disabled="true"
                        className="flex cursor-not-allowed items-center gap-2 rounded-capsule px-4 py-3 font-display text-nav text-texte opacity-50"
                      >
                        {link.label}
                      </span>
                    </li>
                  )
                }
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      aria-current={current ? "page" : undefined}
                      className={`flex items-center gap-2 rounded-capsule px-4 py-3 font-display text-nav text-texte transition-colors duration-200 ease-out hover:bg-beurre${current ? " bg-beurre" : ""}`}
                    >
                      {link.label}
                      {link.badge && link.badge.count > 0 ? <Badge {...link.badge} /> : null}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
          {actions.length > 0 ? (
            <div className="flex flex-col gap-3">
              {actions.map((action) => (
                <Button key={action.href} asChild>
                  <Link href={action.href} onClick={() => setOpen(false)}>
                    {action.label}
                  </Link>
                </Button>
              ))}
            </div>
          ) : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

export { MobileMenu, NavLinks, type MenuLink }
