"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

/*
 * One capsule of the back-office navigation. It is the current one when the URL is its own or below it (the overview only on its own URL). The current one scrolls itself
 * into view on a phone, where the capsules sit on one line that scrolls
 * sideways; on a wider screen they all show, and nothing moves. Only the line
 * scrolls, never the page, so a restored scroll position stays where it was.
 */
function AdminNavLink({
  href,
  exact = false,
  className,
  currentClassName,
  ...props
}: Omit<React.ComponentProps<typeof Link>, "href"> & { href: string; exact?: boolean; currentClassName?: string }) {
  const pathname = usePathname()
  const current = pathname === href || (!exact && pathname.startsWith(`${href}/`))
  const ref = React.useRef<HTMLAnchorElement>(null)

  React.useEffect(() => {
    const link = ref.current
    const line = link?.closest("ul")
    if (!current || !link || !line) return
    const overflow = link.getBoundingClientRect().right - line.getBoundingClientRect().right
    if (overflow > 0) line.scrollLeft += overflow
  }, [current])

  return (
    <Link
      ref={ref}
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(className, current && currentClassName)}
      {...props}
    />
  )
}

export { AdminNavLink }
