import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

/*
 * Each title in the display face keeps its words whole (JAM-642, JAM-660).
 * A heading element (h1, h2, h3, or a `Heading` or `Title` variable) with the
 * class `font-display` must render its text through `KeepWords` or
 * `keepWordsIn`. The scan covers the signed-in spaces, the auth pages and
 * every component.
 */

const src = fileURLToPath(new URL("../../", import.meta.url))
const ROOTS = ["app/(portail)", "app/(auth)", "components"]
const OPENING = /<(h[1-3]|Heading|Title)\b([^>]*)>/g

function tsxFiles(root: string): string[] {
  return readdirSync(join(src, root), { recursive: true, encoding: "utf8" })
    .filter((path) => path.endsWith(".tsx"))
    .map((path) => join(root, path))
}

function titlesWithoutKeepWords(path: string): string[] {
  const text = readFileSync(join(src, path), "utf8")
  const misses: string[] = []
  for (const match of text.matchAll(OPENING)) {
    if (!match[2].includes("font-display")) continue
    const at = match.index ?? 0
    const start = at + match[0].length
    const end = text.indexOf(`</${match[1]}>`, start)
    const body = text.slice(start, end === -1 ? undefined : end)
    if (!/KeepWords|keepWordsIn/.test(body)) {
      const line = text.slice(0, at).split("\n").length
      misses.push(`${path}:${line}`)
    }
  }
  return misses
}

describe("display-face titles keep their words (JAM-660)", () => {
  it("finds files to scan", () => {
    expect(ROOTS.flatMap(tsxFiles).length).toBeGreaterThan(50)
  })

  it("renders each display-face heading through KeepWords", () => {
    expect(ROOTS.flatMap(tsxFiles).flatMap(titlesWithoutKeepWords)).toEqual([])
  })
})
