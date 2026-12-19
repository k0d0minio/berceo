import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

/*
 * Buttons never wrap (DA p. 23). No `<Button>` in a `.tsx` file of src takes
 * `whitespace-normal`. The wrapper selector `[&_button]:whitespace-normal` is
 * not a `<Button>` className and is not matched.
 */

const src = fileURLToPath(new URL("../../", import.meta.url))
const OPENING = /<Button\b[^>]*>/g

// Pages allowed to keep it. qui-sommes-nous goes in 27-qui-sommes-nous-cta-fin.
const EXCEPTIONS = [
  "app/(public)/design-system/page.tsx",
  "app/(public)/qui-sommes-nous/page.tsx",
]

function tsxFiles(): string[] {
  return readdirSync(src, { recursive: true, encoding: "utf8" }).filter((path) => path.endsWith(".tsx"))
}

function wrappingButtons(path: string): string[] {
  const text = readFileSync(join(src, path), "utf8")
  const hits: string[] = []
  for (const match of text.matchAll(OPENING)) {
    if (!/(?<![:\w-])whitespace-normal/.test(match[0])) continue
    const line = text.slice(0, match.index ?? 0).split("\n").length
    hits.push(`src/${path}:${line}`)
  }
  return hits
}

describe("buttons stay on one line", () => {
  it("finds files to scan", () => {
    expect(tsxFiles().length).toBeGreaterThan(100)
  })

  it("gives no <Button> whitespace-normal", () => {
    const files = tsxFiles().filter((path) => !EXCEPTIONS.includes(path.split("\\").join("/")))
    expect(files.flatMap(wrappingButtons)).toEqual([])
  })
})
