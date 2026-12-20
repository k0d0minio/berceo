"use client"

import { useRouter } from "next/navigation"
import * as React from "react"

import { CommuneCombobox } from "@/components/famille/commune-combobox"
import { Button } from "@/components/ui/button"
import { words } from "@/content/locale"
import { recherche } from "@/content/recherche"
import { communeByName, parseLocalityValue } from "@/lib/communes"
import { communePath } from "@/lib/recherche/slugs"

/*
 * A visitor's way to her commune's page: the search's commune field, then a
 * button that opens `/garde-de-nuit/<commune>`. The field's value is a picked
 * locality, or a commune name typed in full; any other text says the commune
 * is unknown and stays on the page.
 */
function CommuneFinder({ "aria-labelledby": labelledBy }: { "aria-labelledby"?: string }) {
  const t = words(recherche).recherche
  const router = useRouter()
  const [error, setError] = React.useState<string | undefined>()

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get("commune") ?? "").trim()
    const ins = parseLocalityValue(value)?.ins ?? communeByName(value)
    const path = ins ? communePath(ins) : null
    if (!path) {
      setError(t.inconnue)
      return
    }
    router.push(path)
  }

  return (
    <form onSubmit={onSubmit} role="search" aria-labelledby={labelledBy} className="flex max-w-2xl flex-col gap-4">
      <CommuneCombobox
        name="commune"
        label={t.label}
        help={t.aide}
        error={error}
        placeholder={t.placeholder}
        emptyText={t.aucuneSuggestion}
        listLabel={t.suggestions}
        defaultValue={null}
      />
      <Button type="submit" className="self-start">
        {t.bouton}
      </Button>
    </form>
  )
}

export { CommuneFinder }
