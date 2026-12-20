"use client"

import * as React from "react"
import { useLinkStatus } from "next/link"

import Loading from "@/app/(public)/loading"

/*
 * The public group's loading indicator from the very click (JAM-1007). The
 * `loading.tsx` boundaries show only once the router holds them; on a slow
 * network a footer link's prefetch is often still on its way, and the old page
 * stayed up for most of a second. A `LinkPending` inside a link reports the
 * link's pending state; `PublicMain` then shows the same indicator in place of
 * the page, as the boundary would, until the next page commits.
 */

const PendingContext = React.createContext<(pending: boolean) => void>(() => {})
const PendingStateContext = React.createContext(false)

/** The public layout's state: whether a link of the header or footer is on its way. */
function PublicPending({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = React.useState(false)
  return (
    <PendingContext value={setPending}>
      <PendingStateContext value={pending}>{children}</PendingStateContext>
    </PendingContext>
  )
}

/** The page, or the loading indicator while a link is pending; the page stays mounted. */
function PublicMain({ children }: { children: React.ReactNode }) {
  const pending = React.use(PendingStateContext)
  return (
    <main className="flex-1">
      {pending ? <Loading /> : null}
      <div hidden={pending} className="contents">
        {children}
      </div>
    </main>
  )
}

/** Placed inside a `Link`: reports its pending state; renders nothing. */
function LinkPending() {
  const { pending } = useLinkStatus()
  const setPending = React.use(PendingContext)
  React.useLayoutEffect(() => {
    if (!pending) return
    setPending(true)
    return () => setPending(false)
  }, [pending, setPending])
  return null
}

export { LinkPending, PublicMain, PublicPending }
