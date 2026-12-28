"use client"

import * as React from "react"
import { useTransition } from "react"

import { decideFile } from "@/app/(portail)/admin/actions"
import { FieldError, FormMessage } from "@/components/auth/field"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { admin } from "@/content/admin"
import { fill, words } from "@/content/locale"
import type { ProfileStatus } from "@/db/schema"
import { REASON_MAX, checkReason, isReviewable, type Decision, type ReasonError } from "@/lib/admin/rules"
import { Textarea } from "@/components/ui/textarea"

/*
 * The three decisions on a file (the guide, "L'outil de vérification"), each
 * behind its confirmation dialog (D-24: validating and asking are confirming
 * answers, refusing the sensitive one). A complément and a refusal carry a
 * reason she will read; it is checked here and again on the server. The page
 * hands over the state it showed, so a decision taken on a stale page is
 * refused rather than applied.
 */
function DecisionPanel({
  profileId,
  name,
  status,
  reviewedAt,
  held,
  student,
  inami,
}: {
  profileId: string
  /** "Prénom Nom", for the dialogs. */
  name: string
  status: ProfileStatus
  /** The last decision's moment as the page read it, ISO, or null. */
  reviewedAt: string | null
  /** A student file while students are not admitted (D-52): no validation. */
  held: boolean
  /** A student file: the attestation de scolarité line shows. */
  student: boolean
  /** Her profession has an INAMI number in the rules: the INAMI line shows. */
  inami: boolean
}) {
  const t = words(admin)
  const d = t.decisions
  const steps = t.dossier.procedure
  const checks = [
    steps.diplomeRecu,
    steps.diplomeLisible,
    steps.nomIdentique,
    steps.professionCoherente,
    ...(inami ? [steps.inami] : []),
    ...(student ? [steps.scolarite] : []),
    steps.casier,
  ]
  const [pending, start] = useTransition()
  const [message, setMessage] = React.useState<string | null>(null)

  const take = (decision: Decision, reason?: string) =>
    start(async () => {
      const result = await decideFile({ profileId, decision, reason, expected: { status, reviewedAt } })
      if (!result.ok) setMessage(d.erreurs[result.error])
      else setMessage(result.email === "echec" ? d.resultats.emailEchec : d.resultats[decision])
    })

  return (
    <div className="flex flex-col gap-4">
      {message ? <FormMessage>{message}</FormMessage> : null}
      {!isReviewable(status) ? (
        <p className="text-corps text-texte">{t.dossier.sansDecision}</p>
      ) : (
        <>
          {held ? <p className="max-w-2xl text-corps text-texte">{t.dossier.etudiantesRetenue}</p> : null}
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-corps font-semibold text-texte">{steps.titre}</legend>
            {checks.map((label) => (
              <label key={label} className="flex min-h-6 items-start gap-3 text-corps text-texte">
                <input type="checkbox" className="mt-1 size-5 shrink-0 accent-sauge" />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
          <div className="flex flex-wrap gap-4">
            <ConfirmDialog
              trigger={
                <Button type="button" variant="taupe" disabled={pending || held}>
                  {d.valider}
                </Button>
              }
              title={d.confirmation.validerTitre}
              description={fill(d.confirmation.valider, { nom: name })}
              action={{ label: d.confirmation.oui, tone: "confirmation", onSelect: () => take("valider") }}
              cancel={{ label: d.confirmation.non, tone: "sensible" }}
            />
            <ReasonDialog
              trigger={
                <Button type="button" variant="raye" disabled={pending}>
                  {d.complement}
                </Button>
              }
              title={fill(d.confirmation.complementTitre, { nom: name })}
              description={d.confirmation.complement}
              tone="confirmation"
              onConfirm={(reason) => take("complement", reason)}
            />
            <ReasonDialog
              trigger={
                <Button type="button" variant="raye" disabled={pending}>
                  {d.refuser}
                </Button>
              }
              title={fill(d.confirmation.refuserTitre, { nom: name })}
              description={d.confirmation.refuser}
              tone="sensible"
              onConfirm={(reason) => take("refuser", reason)}
            />
          </div>
        </>
      )}
    </div>
  )
}

/** The dialog's own words, where they are not the decisions' (the fee's refund). */
type ReasonLabels = { oui: string; non: string; motif: string; motifAide: string }

/**
 * A confirmation that asks for the reason first, and stays open until it is
 * valid. `max` and `errors` set a shorter limit and its words (the founders'
 * notes of annulations-back-office: 500 characters).
 */
function ReasonDialog({
  trigger,
  title,
  description,
  tone,
  onConfirm,
  labels,
  max = REASON_MAX,
  errors,
}: {
  trigger: React.ReactElement
  title: string
  description: string
  /** The confirming answer's colour: green to ask, red to refuse (JAM-300). */
  tone: "confirmation" | "sensible"
  onConfirm: (reason: string) => void
  labels?: ReasonLabels
  max?: number
  errors?: Record<ReasonError, string>
}) {
  const d = words(admin).decisions
  const l = labels ?? d.confirmation
  const id = React.useId()
  const [reason, setReason] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)

  return (
    <ConfirmDialog
      trigger={trigger}
      title={title}
      description={description}
      onOpenChange={(open) => {
        if (!open) setError(null)
      }}
      action={{
        label: l.oui,
        tone,
        onSelect: (event) => {
          const checked = checkReason(reason, max)
          if (!checked.ok) {
            event.preventDefault()
            setError((errors ?? d.erreurs)[checked.error])
            return
          }
          onConfirm(checked.value)
          setReason("")
        },
      }}
      cancel={{ label: l.non, tone: tone === "sensible" ? "confirmation" : "sensible" }}
    >
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-motif`} className="text-corps font-semibold text-texte">
          {l.motif}
        </label>
        <Textarea
          id={`${id}-motif`}
          rows={4}
          maxLength={max}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={[`${id}-aide`, error ? `${id}-erreur` : ""].filter(Boolean).join(" ")}
        />
        <p id={`${id}-aide`} className="px-6 text-legende text-texte">
          {l.motifAide}
        </p>
        {error ? (
          <FieldError id={`${id}-erreur`} role="alert">
            {error}
          </FieldError>
        ) : null}
      </div>
    </ConfirmDialog>
  )
}

export { DecisionPanel, ReasonDialog }
