import { describe, expect, it } from "vitest"

import { wordRuns } from "./keep-words"

describe("wordRuns (JAM-642)", () => {
  it("keeps a word with a hyphen on one line", () => {
    expect(wordRuns("Comment Berceo vérifie-t-il les professionnelles")).toEqual([
      { text: "Comment", keep: false },
      { text: "Berceo", keep: false },
      { text: "vérifie-t-il", keep: true },
      { text: "les", keep: false },
      { text: "professionnelles", keep: false },
    ])
  })

  it("keeps a sign after the French space with its word", () => {
    expect(wordRuns("Pourquoi Berceo ?")).toEqual([
      { text: "Pourquoi", keep: false },
      { text: "Berceo ?", keep: true },
    ])
    expect(wordRuns("Un engagement : vous")).toEqual([
      { text: "Un", keep: false },
      { text: "engagement :", keep: true },
      { text: "vous", keep: false },
    ])
  })

  it("keeps the French quotes with the word they hold", () => {
    expect(wordRuns("« Berceo »").map((run) => run.text)).toEqual(["« Berceo »"])
  })

  it("keeps every word of the title, in order", () => {
    const title = "La présence est-elle possible ?"
    expect(wordRuns(title).map((run) => run.text).join(" ")).toBe(title)
  })

  it("gives nothing for an empty title", () => {
    expect(wordRuns("  ")).toEqual([])
  })
})
