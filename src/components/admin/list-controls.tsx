import Link from "next/link"

import { admin } from "@/content/admin"
import { fill, words } from "@/content/locale"
import { FilterLinks, ListArea, ListPending } from "./list-filters"

const link = "text-corps font-semibold text-texte underline underline-offset-4"

/** A list's address with these parameters, empty ones left out. */
export function listHref(path: string, params: Record<string, string | null | undefined>): string {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) if (value) query.set(key, value)
  const text = query.toString()
  return text ? `${path}?${text}` : path
}

/** Previous and next page, and where we are; nothing when the list fits one page. */
function Pager({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  const t = words(admin).pages
  if (pages <= 1) return null
  return (
    <nav aria-label={t.libelle} className="flex flex-wrap items-center gap-6 text-corps text-texte">
      {page > 1 ? (
        <Link href={href(page - 1)} className={link}>
          {t.precedente}
        </Link>
      ) : null}
      <span>{fill(t.position, { n: String(page), total: String(pages) })}</span>
      {page < pages ? (
        <Link href={href(page + 1)} className={link}>
          {t.suivante}
        </Link>
      ) : null}
    </nav>
  )
}

export { FilterLinks, ListArea, ListPending, Pager }
