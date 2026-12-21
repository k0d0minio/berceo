import * as React from "react"
import Link from "next/link"

import { BerceoLogomark, BerceoWordmark } from "@/components/berceo-logo"
import { MobileMenu, NavLinks, type MenuLink } from "@/components/shell/mobile-menu"
import { FooterSocial } from "@/components/shell/public-footer"
import { cn } from "@/lib/utils"
import { common } from "@/content/common"
import { portal } from "@/content/portal"
import { words } from "@/content/locale"

/*
 * The signed-in portal's frame (JAM-327): the header of the DA's slide 19 on
 * a sage band, with the white logomark (slide 5: the portals) and the
 * portal's navigation in white capitals (passed in — each feature brings its
 * own entries, a count beside one when it has one), and the page on pearl
 * below, where its white cards of 32 px show. From xl the navigation sits in
 * the header; below xl it opens from the menu button. The family's seven
 * entries in capitals are too many for the header's row, so with
 * `menu="always"` they open from the menu button at every width and the
 * header keeps the logomark, the button and the sign-out (JAM-810; the
 * wrapping list of JAM-650 stays for the professional). `actions` is the header's right-hand slot
 * (sign-out, later the account). `legal` is the footer's links at the bottom
 * of the screen: the general conditions and the privacy policy (round 2,
 * JAM-301). `footer` replaces that line with a compact sage band like the
 * public footer's: the white wordmark, the networks' icons and its links
 * (JAM-811, the family's and the professional's spaces).
 */
function PortalShell({
  nav,
  home,
  actions,
  pageActions = actions,
  legal,
  footer,
  menu = "xl",
  children,
}: {
  nav: readonly MenuLink[]
  /** Where the logomark leads: the portal's own home, never the public site. */
  home: string
  actions?: React.ReactNode
  /** The same slot at the foot of the page, under xl; the header's own when absent. */
  pageActions?: React.ReactNode
  legal?: readonly { label: string; href: string }[]
  footer?: readonly { label: string; href: string }[]
  /** "always": the panel at every width, the sign-out in the header at every width. */
  menu?: "xl" | "always"
  children: React.ReactNode
}) {
  const t = words(portal)
  const always = menu === "always"

  return (
    <div className="espace-blanc flex min-h-dvh flex-col bg-blanc">
      <header className="bg-encre-sauge text-blanc [--ring:var(--blanc)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3 md:px-8">
          <Link
            href={home}
            aria-label={t.header.homeLabel}
            className="shrink-0 rounded-md"
          >
            <BerceoLogomark className="h-12 w-auto" />
          </Link>

          <nav aria-label={t.header.navLabel} className={always ? "hidden" : "hidden min-w-0 flex-1 xl:block"}>
            <ul className="flex flex-wrap items-center justify-end gap-1">
              <NavLinks links={nav} home={home} variant="portal" />
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            {actions ? <div className={cn("[&_button]:bg-encre-sauge [&_button:hover]:text-texte", always ? undefined : "hidden xl:block")}>{actions}</div> : null}
            <div className={always ? undefined : "xl:hidden"}>
              <MobileMenu
                variant="sauge"
                links={nav}
                home={home}
                labels={{
                  open: t.header.openMenu,
                  close: t.header.closeMenu,
                  title: t.header.menuTitle,
                  nav: t.header.navLabel,
                }}
              />
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 md:px-8 md:py-16">
        {children}
      </main>
      {pageActions && !always ? (
        <div className="border-t border-blanc px-4 py-6 xl:hidden">{pageActions}</div>
      ) : null}
      {footer && footer.length > 0 ? (
        <footer className="bg-sauge text-blanc [--ring:var(--blanc)]">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:flex-row md:items-center md:justify-between md:px-8">
            <div className="flex flex-col gap-3">
              <BerceoWordmark aria-hidden className="w-32 self-start" />
              <FooterSocial />
            </div>
            <nav aria-label={words(common).footer.navLabel}>
              <ul className="flex flex-wrap gap-x-8 gap-y-2">
                {footer.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-corps underline-offset-4 hover:underline">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </footer>
      ) : legal && legal.length > 0 ? (
        <footer className="border-t border-blanc">
          <nav aria-label={t.footer.navLabel} className="mx-auto max-w-6xl px-4 py-6 md:px-8">
            <ul className="flex flex-wrap gap-x-8 gap-y-2">
              {legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="rounded-md text-legende text-texte underline-offset-4 hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </footer>
      ) : null}
    </div>
  )
}

export { PortalShell }
