import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { EmptyState } from "@/components/ui/empty-state"

describe("EmptyState (JAM-1004)", () => {
  const html = renderToStaticMarkup(
    createElement(
      EmptyState,
      { icon: () => null, text: "Aucun code promo." },
      createElement("button", { "data-slot": "button" }, "Publier"),
    ),
  )

  it("renders the white block with the texte ink", () => {
    expect(html).toContain("bg-blanc")
    expect(html).toContain("text-texte")
    expect(html).not.toContain("bg-taupe")
    expect(html).toContain("Aucun code promo.")
  })

  it("repaints its buttons white on the sage ink, as the contrast pairs measure", () => {
    expect(html.replaceAll("&amp;", "&")).toContain("[&_[data-slot=button]]:bg-encre-sauge")
    expect(html.replaceAll("&amp;", "&")).toContain("[&_[data-slot=button]]:text-blanc")
  })
})
