import { Fragment, type ReactNode } from "react"

/*
 * A title breaks between words only (JAM-642). CSS turns off the automatic
 * hyphen (globals.css), but a browser still breaks a word at its own hyphen
 * (« vérifie-t- / il ») and puts a lone « ? » on a new line after the French
 * space. `wordRuns` cuts a title into runs that must stay on one line: a
 * word with a hyphen, and a word with the sign that follows it (? ! : ; »)
 * or the « that comes before it. `KeepWords` renders each such run with no
 * break inside. The text itself does not change.
 */

export type WordRun = { text: string; keep: boolean }

const TRAILING_SIGN = /^[?!:;»]+$/
const OPENING_QUOTE = "«"

export function wordRuns(text: string): WordRun[] {
  const runs: WordRun[] = []
  for (const word of text.trim().split(/\s+/)) {
    if (!word) continue
    const last = runs.at(-1)
    if (last && (TRAILING_SIGN.test(word) || last.text === OPENING_QUOTE)) {
      last.text = `${last.text} ${word}`
      last.keep = true
      continue
    }
    runs.push({ text: word, keep: word.includes("-") || word === OPENING_QUOTE })
  }
  return runs
}

export function KeepWords({ text }: { text: string }) {
  return wordRuns(text).map((run, index) => (
    <Fragment key={index}>
      {index > 0 ? " " : null}
      {run.keep ? <span className="whitespace-nowrap">{run.text}</span> : run.text}
    </Fragment>
  ))
}

/*
 * An H2 with a word longer than 12 letters may be wider than a phone's block
 * at 30 px: it takes the shrinking size, `text-h2-long` (JAM-642, JAM-958).
 */
export function hasLongWord(text: string): boolean {
  return text.split(/\s+/).some((word) => (word.match(/\p{L}/gu)?.length ?? 0) > 12)
}

/* The same for a title that may be a string or other content: only a string changes. */
export function keepWordsIn(node: ReactNode): ReactNode {
  return typeof node === "string" ? <KeepWords text={node} /> : node
}
