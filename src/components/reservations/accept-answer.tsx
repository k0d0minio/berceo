"use client"

import { useId, useState, useTransition } from "react"

import { FieldError } from "@/components/auth/field"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { fill, words } from "@/content/locale"
import { reservations } from "@/content/reservations"

/*
 * « Accepter et réserver » opens « Récapitulatif de votre garde » (the guide,
 * « La réservation »): the date, the hours, the duration, her first name, her
 * profession, her rates (the extra hour's too, profil-tarifs), and the line
 * saying the family pays her directly (D-1). Confirming is green, going back
 * red (D-24). No word about insurance (D-8). Confirming books the garde at
 * once, with no service fee and no Stripe page (JAM-623); the server holds
 * every rule again. An answer that proposes a different start (JAM-306) shows each night's
 * proposal and a checkbox, « J'accepte l'horaire proposé par [Prénom] »: the
 * family confirms only once it is ticked. The action carries what she
 * confirmed, and the server books only that proposal.
 */

type Recap = {
  /** One date, or every night of a regular request (JAM-302). */
  date: string
  /** « 4 nuits »: a regular request booked at once (JAM-302); absent for one night. */
  nuits?: string
  heures: string
  duree: string
  prenom: string
  profession: string
  tarif: string
  /** « 15 € par heure supplémentaire »; absent on an answer given before profil-tarifs. */
  tarifHeure?: string
  /**
   * The nights whose start she proposes to change, one line each (JAM-306);
   * absent or empty for an answer at the family's times.
   */
  horairesAdaptes?: readonly string[]
}

function AcceptAnswer({ recap, onAccept }: { recap: Recap; onAccept: () => Promise<void> }) {
  const t = words(reservations)
  const l = t.recapitulatif.libelles
  const [pending, startTransition] = useTransition()
  const adapted = recap.horairesAdaptes ?? []
  const needsConsent = adapted.length > 0
  const [consent, setConsent] = useState(false)
  const [missing, setMissing] = useState(false)
  const consentId = useId()
  const rows: [string, string][] = [
    [recap.nuits ? l.dates : l.date, recap.date],
    ...(recap.nuits ? [[l.nuits, recap.nuits] as [string, string]] : []),
    [l.heure, recap.heures],
    [l.duree, recap.duree],
    [l.professionnelle, recap.prenom],
    [l.profession, recap.profession],
    [l.tarif, recap.tarif],
    ...(recap.tarifHeure ? [[l.tarifHeure, recap.tarifHeure] as [string, string]] : []),
  ]

  return (
    <ConfirmDialog
      trigger={<Button variant="taupe" disabled={pending}>{pending ? t.famille.enCours : t.famille.accepter}</Button>}
      title={t.recapitulatif.titre}
      description={t.recapitulatif.paiement}
      action={{
        label: t.recapitulatif.confirmer,
        tone: "confirmation",
        onSelect: (event) => {
          // The adapted start is accepted in words, never by default (JAM-306): the dialog stays open until it is.
          if (needsConsent && !consent) {
            event.preventDefault()
            setMissing(true)
            return
          }
          startTransition(onAccept)
        },
      }}
      cancel={{ label: t.recapitulatif.renoncer, tone: "sensible" }}
    >
      <dl className="flex flex-col gap-3">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-wrap justify-between gap-x-4">
            <dt className="text-corps font-semibold text-texte">{label}</dt>
            <dd className="text-corps text-texte">{value}</dd>
          </div>
        ))}
      </dl>
      {needsConsent ? (
        <div className="flex flex-col gap-2 rounded-carte border border-solid border-taupe px-4 py-4 text-corps text-texte">
          <p className="font-semibold">{fill(t.famille.horaires.titre, { prenom: recap.prenom })}</p>
          <ul className="flex flex-col gap-1">
            {adapted.map((ligne) => (
              <li key={ligne} className="font-semibold text-texte">
                {ligne}
              </li>
            ))}
          </ul>
          <label htmlFor={consentId} className="flex items-start gap-3">
            <input
              id={consentId}
              type="checkbox"
              checked={consent}
              onChange={(event) => {
                setConsent(event.target.checked)
                if (event.target.checked) setMissing(false)
              }}
              aria-invalid={missing ? true : undefined}
              aria-describedby={missing ? `${consentId}-erreur` : undefined}
              className="mt-1 size-5 shrink-0 accent-sauge"
            />
            <span>{fill(t.famille.horaires.accepter, { prenom: recap.prenom })}</span>
          </label>
          {missing ? (
            <FieldError id={`${consentId}-erreur`} role="alert" className="px-0">
              {t.famille.horaires.accepterRequis}
            </FieldError>
          ) : null}
        </div>
      ) : null}
    </ConfirmDialog>
  )
}

export { AcceptAnswer }
