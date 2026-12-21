"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"

import { FormMessage } from "@/components/auth/field"
import { words } from "@/content/locale"
import { professionnelle } from "@/content/professionnelle"

/* The line a professional reads on the page she lands on after confirming her declarations (`?declarations=confirmees`). */
function Line() {
  const confirmed = useSearchParams().get("declarations") === "confirmees"
  return confirmed ? <FormMessage>{words(professionnelle).messages.declarationsConfirmees}</FormMessage> : null
}

function DeclarationsConfirmed() {
  return (
    <React.Suspense fallback={null}>
      <Line />
    </React.Suspense>
  )
}

export { DeclarationsConfirmed }
