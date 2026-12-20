"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { createContext, useContext, useState, useTransition } from "react"

import { cn } from "@/lib/utils"

type Pending = { busy: boolean; target: string | null; go: (href: string) => void }

const PendingContext = createContext<Pending>({ busy: false, target: null, go: () => {} })

/*
 * Shares one navigation in transition between a list's filters and its list
 * area: the clicked filter is marked at once, the list says it is loading.
 */
function ListPending({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [busy, startTransition] = useTransition()
  const [target, setTarget] = useState<string | null>(null)
  const go = (href: string) => {
    setTarget(href)
    startTransition(() => router.push(href))
  }
  return <PendingContext value={{ busy, target, go }}>{children}</PendingContext>
}

/** The list area: dimmed and busy while a filter's list loads. */
function ListArea({ children }: { children: React.ReactNode }) {
  const { busy } = useContext(PendingContext)
  return (
    <div
      aria-busy={busy ? "true" : undefined}
      className={cn("flex flex-col gap-6 transition-opacity duration-200 ease-out", busy && "opacity-50")}
    >
      {children}
    </div>
  )
}

/*
 * A list's filters as capsule links, the current one marked (the DA's filters
 * are capsules). A link, not a form: each filter is an address the overview
 * can point at (D-133); only a plain left click is taken over, to show the
 * clicked filter at once. White on the pearl page (JAM-327).
 */
function FilterLinks({
  label,
  options,
}: {
  label: string
  options: readonly { label: string; href: string; current: boolean }[]
}) {
  const { busy, target, go } = useContext(PendingContext)
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2">
        {options.map((option) => {
          const chosen = busy && target !== null ? option.href === target : option.current
          return (
            <li key={option.href}>
              <Link
                href={option.href}
                aria-current={chosen ? "true" : undefined}
                onClick={(event) => {
                  if (event.defaultPrevented || event.button !== 0) return
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                  event.preventDefault()
                  go(option.href)
                }}
                className={cn(
                  "inline-flex min-h-12 items-center rounded-capsule border border-solid border-taupe bg-blanc px-5 text-corps text-texte transition-colors duration-200 ease-out hover:bg-beurre",
                  chosen && "border-beurre bg-beurre font-semibold",
                )}
              >
                {option.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export { FilterLinks, ListArea, ListPending }
