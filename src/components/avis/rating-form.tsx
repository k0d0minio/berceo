"use client"

import * as React from "react"
import { useActionState } from "react"

import { FieldError, FormMessage } from "@/components/auth/field"
import { Button } from "@/components/ui/button"
import { avis } from "@/content/avis"
import { fill, words } from "@/content/locale"
import { MAX_SCORE, type RatingState } from "@/lib/avis/rules"

import { Star } from "./stars"

/*
 * The rating form (avis-etoiles, D-18, D-115, D-117): four criteria, each a
 * radiogroup of five stars. Native radios, visually hidden, so the arrow keys
 * move within a criterion and Tab from one to the next; each star is a 44 px
 * target with its own accessible name, « 3 étoiles sur 5 ». No text field of
 * any kind. The server re-checks everything; the form only collects four
 * whole numbers.
 */

const t = words(avis).formulaire
const { erreurs } = words(avis)

function starName(n: number): string {
  return fill(n === 1 ? t.etoile : t.etoiles, { n: String(n) })
}

/** The names (`score_1`…) of the criteria that have no star in the form's data. */
function unrated(count: number, has: (name: string) => boolean): string[] {
  return Array.from({ length: count }, (_, i) => `score_${i + 1}`).filter((name) => !has(name))
}

/** The sentence that lists the criteria still without a star, or null when none is. */
function missingMessage(labels: readonly string[], missing: readonly string[]): string | null {
  const names = labels.filter((_, i) => missing.includes(`score_${i + 1}`))
  return names.length === 0 ? null : fill(erreurs.manque, { criteres: names.join(", ") })
}

function StarInput({
  name,
  label,
  error,
  onRate,
}: {
  name: string
  label: string
  /** Shown under the group, which then reads as invalid. */
  error?: string
  onRate?: () => void
}) {
  const errorId = React.useId()
  const [value, setValue] = React.useState(0)
  const [hover, setHover] = React.useState(0)
  const shown = hover || value

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-corps font-semibold text-texte">{label}</legend>
      <div
        role="radiogroup"
        aria-label={label}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="flex"
        onMouseLeave={() => setHover(0)}>
        {Array.from({ length: MAX_SCORE }, (_, i) => {
          const n = i + 1
          return (
            <label
              key={n}
              onMouseEnter={() => setHover(n)}
              className="flex size-11 cursor-pointer items-center justify-center rounded-capsule has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sauge"
            >
              <input
                type="radio"
                name={name}
                value={n}
                checked={value === n}
                onChange={() => {
                  setValue(n)
                  onRate?.()
                }}
                aria-label={starName(n)}
                className="sr-only"
              />
              <Star filled={n <= shown} className="size-7" />
            </label>
          )
        })}
      </div>
      {error ? <FieldError id={errorId} className="px-0">{error}</FieldError> : null}
    </fieldset>
  )
}

function RatingForm({
  action,
  labels,
}: {
  action: (state: RatingState, form: FormData) => Promise<RatingState>
  labels: readonly string[]
}) {
  const [state, submit, pending] = useActionState(action, {})
  const { refus } = words(avis)
  const [missing, setMissing] = React.useState<string[]>([])
  const error = state.error
  const message =
    missingMessage(labels, missing) ??
    (error === undefined ? null : error === "incomplet" || error === "generique" ? erreurs[error] : refus[error])

  // The browser's bubble would hide our message and is not announced: check here, before the action.
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget)
    const absent = unrated(labels.length, (name) => Boolean(data.get(name)))
    setMissing(absent)
    if (absent.length === 0) return
    event.preventDefault()
    event.currentTarget.querySelector<HTMLInputElement>(`input[name="${absent[0]}"]`)?.focus()
  }

  return (
    // A white card on the pearl page (JAM-327).
    <form action={submit} onSubmit={onSubmit} className="flex max-w-2xl flex-col gap-8 rounded-carte bg-blanc px-6 py-8 md:px-10">
      {message ? <FormMessage>{message}</FormMessage> : null}
      <p className="text-corps text-texte">{t.consigne}</p>
      {labels.map((label, i) => (
        <StarInput
          key={label}
          name={`score_${i + 1}`}
          label={label}
          error={missing.includes(`score_${i + 1}`) ? erreurs.critere : undefined}
          onRate={() => setMissing((names) => names.filter((n) => n !== `score_${i + 1}`))}
        />
      ))}
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? t.envoi : t.bouton}
      </Button>
    </form>
  )
}

export { missingMessage, RatingForm, StarInput, unrated }
