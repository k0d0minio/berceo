"use client"

import { useActionState, useRef, type ReactNode } from "react"
import Link from "next/link"

import {
  renewDeclarations,
  submitFile,
  type DeclarationsState,
} from "@/app/(portail)/espace/professionnelle/actions"
import { BlockingCount, FieldError, FormMessage, useFocusFirstBlocking } from "@/components/auth/field"
import { CHARTER_TITLE_ID } from "@/components/professionnelle/charte"
import { Button } from "@/components/ui/button"
import { words } from "@/content/locale"
import { professionnelle } from "@/content/professionnelle"
import { SPACES } from "@/lib/auth/routing"
import { DECLARATIONS, PROFESSIONAL_STATUSES } from "@/lib/professionnelle/rules"

/*
 * Step 4, "Validez vos déclarations" (B-07, D-6, onboarding-retour-1): her
 * status, the eight sworn declarations, then « Charte des professionnelles Berceo » in full and
 * its own checkbox, all required. Sending stores one timestamped row per
 * checkbox with its wording version and puts the file in review. With
 * `mode="renouvellement"` the same block serves a submitted file whose
 * declarations carry an older version: it appends the new set and changes no
 * status. The charter comes rendered from the server page, its title carrying
 * `CHARTER_TITLE_ID`. A refused send marks each box left empty in red, counts
 * them above the button and moves to the first one (onboarding-retour-1).
 */
function DeclarationsForm({
  mode = "inscription",
  retour,
  charte,
}: {
  mode?: "inscription" | "renouvellement"
  /** Where she was going when the guard sent her here. */
  retour?: string
  charte: ReactNode
}) {
  const [state, submit, pending] = useActionState<DeclarationsState, FormData>(
    mode === "inscription" ? submitFile : renewDeclarations,
    {},
  )
  const t = words(professionnelle)
  // The boxes left empty, once the server refused the send for them.
  const empty =
    state.message === "declarations" ? DECLARATIONS.filter((key) => !state.ticked?.includes(key)) : []
  // Her status, once the server refused the send for it.
  const noStatus = (state.message === "declarations" || state.message === "statut") && !state.statut
  const form = useRef<HTMLFormElement>(null)
  useFocusFirstBlocking(form, state, empty.length + (noStatus ? 1 : 0))

  const box = (key: (typeof DECLARATIONS)[number]) => {
    const blocks = empty.includes(key)
    const errorId = `declaration-${key}-erreur`
    return (
      <div key={key} className="flex flex-col gap-2">
        {/* An outline, not a border: it marks the box without moving the text. */}
        <label
          className={
            blocks
              ? "flex items-start gap-3 rounded-carte text-corps text-texte outline-1 outline-offset-4 outline-destructive"
              : "flex items-start gap-3 text-corps text-texte"
          }
        >
          <input
            type="checkbox"
            name="declarations"
            value={key}
            required
            defaultChecked={state.ticked?.includes(key)}
            aria-invalid={blocks ? true : undefined}
            aria-describedby={blocks ? errorId : undefined}
            className="case-alignee size-5 shrink-0 accent-sauge"
          />
          <span>{t.declarations.textes[key]}</span>
        </label>
        {blocks ? (
          <FieldError id={errorId} className="px-8">
            {t.erreurs.caseRequise}
          </FieldError>
        ) : null}
      </div>
    )
  }

  return (
    // A white card on the pearl page (JAM-327): the charter's pearl card stays pearl inside it.
    <form
      action={submit}
      noValidate
      className="flex max-w-2xl flex-col gap-6 rounded-carte bg-blanc px-6 py-8 md:px-10"
    >
      {state.message && state.message !== "enregistre" && state.message !== "statut" ? (
        <FormMessage>{t.erreurs[state.message]}</FormMessage>
      ) : null}

      {retour ? <input type="hidden" name="retour" value={retour} /> : null}

      <p className="text-corps text-texte">
        {mode === "inscription" ? t.declarations.intro : t.declarations.nouvellesIntro}
      </p>

      {/* Her status, first: one of four, required. */}
      <fieldset className="flex flex-col gap-3" data-champ>
        <legend className="mb-1 text-corps font-semibold text-texte">{t.champs.statut}</legend>
        <p className="text-legende text-texte">{t.champs.statutAide}</p>
        {PROFESSIONAL_STATUSES.map((value, i) => (
          <label key={value} className="flex items-start gap-3 text-corps text-texte">
            <input
              type="radio"
              name="statut"
              value={value}
              required
              defaultChecked={state.statut === value}
              aria-invalid={noStatus && i === 0 ? true : undefined}
              aria-describedby={noStatus ? "statut-erreur" : undefined}
              className="case-alignee size-5 shrink-0 accent-sauge"
            />
            <span>{t.statuts[value]}</span>
          </label>
        ))}
        {noStatus ? <FieldError id="statut-erreur">{t.erreurs.statut}</FieldError> : null}
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="sr-only">{t.etapes.titres.declarations}</legend>
        {DECLARATIONS.filter((key) => key !== "charte").map(box)}
      </fieldset>

      {/* The charter in full, in a card she scrolls with the mouse or the keyboard. */}
      <section
        aria-labelledby={CHARTER_TITLE_ID}
        tabIndex={0}
        className="max-h-[32rem] overflow-y-auto rounded-carte bg-perle px-6 py-6 md:px-8"
      >
        {charte}
      </section>

      {box("charte")}

      <BlockingCount count={empty.length + (noStatus ? 1 : 0)} />

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" variant="taupe" disabled={pending}>
          {pending ? t.boutons.enCours : mode === "inscription" ? t.declarations.envoyer : t.declarations.confirmer}
        </Button>
        {mode === "inscription" ? (
          <Link href={`${SPACES.professionnel}/inscription/justificatifs`} className="w-fit rounded-md text-corps font-semibold text-texte underline underline-offset-4">
            {t.boutons.retour}
          </Link>
        ) : null}
      </div>
    </form>
  )
}

export { DeclarationsForm }
