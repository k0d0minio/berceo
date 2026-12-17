"use client"

import * as React from "react"
import Link from "next/link"

/*
 * One capsule of the back-office navigation. The current one scrolls itself
 * into view on a phone, where the capsules sit on one line that scrolls
 * sideways; on a wider screen they all show, and nothing moves. Only the line
 * scrolls, never the page, so a restored scroll position stays where it was.
 */
function AdminNavLink({ current, ...props }: React.ComponentProps<typeof Link> & { current: boolean }) {
  const ref = React.useRef<HTMLAnchorElement>(null)

  React.useEffect(() => {
    const link = ref.current
    const line = link?.closest("ul")
    if (!current || !link || !line) return
    const overflow = link.getBoundingClientRect().right - line.getBoundingClientRect().right
    if (overflow > 0) line.scrollLeft += overflow
  }, [current])

  return <Link ref={ref} aria-current={current ? "page" : undefined} {...props} />
}

export { AdminNavLink }
