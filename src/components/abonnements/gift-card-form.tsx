"use client"

import * as React from "react"
import { useTransition } from "react"

import { startGiftCardAction } from "@/app/(public)/carte-cadeau/actions"
import { BlockingCount, Field, FieldError, useFocusFirstBlocking } from "@/components/auth/field"
import { Button } from "@/components/ui/button"
import { KeepWords } from "@/components/ui/keep-words"
import { Textarea } from "@/components/ui/textarea"
import { carteCadeau } from "@/content/carte-cadeau"
import { fill, words } from "@/content/locale"
import { formatCents } from "@/lib/abonnements/format"
import { NIGHT_PASS_CHOICE } from "@/lib/abonnements/rules"
import {
  GIFT_CARD_MESSAGE_MAX,
  GIFT_CARD_NAME_MAX,
  GIFT_CARD_VALIDITY_MONTHS,
  type GiftCardFormError,
} from "@/lib/abonnements/gift-card-rules"
import type { GiftCardOffer } from "@/lib/abonnements/gift-cards"

/*
 * « Carte cadeau » (JAM-961): the five plans, each with the price of its card
 * (its value, or the lower price the founders set), then the buyer's name, the
 * recipient's e-mail and a message. The server reads the form again and the
 * button opens Stripe's page. An error shows under the field it blocks.
 */
function GiftCardForm({ offers }: { offers: readonly GiftCardOffer[] }) {
  const t = words(carteCadeau)
  const [plan, setPlan] = React.useState<string>("")
  const form = React.useRef<HTMLFormElement>(null)
  const [refusal, setRefusal] = React.useState<{ errors: GiftCardFormError[]; generique: boolean } | null>(null)
  const [opening, setOpening] = React.useState(false)
  const [pending, start] = useTransition()
  const errors = refusal?.errors ?? []
  const busy = pending || opening
  useFocusFirstBlocking(form, refusal, errors.length)
  const chosen = offers.find((offer) => offer.plan === plan)

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    setRefusal(null)
    const data = new FormData(event.currentTarget)
    start(async () => {
      const result = await startGiftCardAction({
        plan,
        buyerName: String(data.get("nom") ?? ""),
        recipientEmail: String(data.get("email") ?? ""),
        message: String(data.get("message") ?? ""),
      })
      if (result.ok) {
        setOpening(true)
        window.location.assign(result.url)
      } else {
        setRefusal({ errors: result.errors, generique: result.generique })
      }
    })
  }

  return (
    <form ref={form} onSubmit={submit} className="flex max-w-xl flex-col gap-6" noValidate>
      <fieldset className="flex flex-col gap-3">
        <legend className="sr-only">{t.formule.titre}</legend>
        {offers.map((offer) => (
          <label key={offer.plan} className="flex items-start gap-3 text-corps text-texte">
            <input
              type="radio"
              className="case-alignee size-5 shrink-0 accent-sauge"
              name="formule"
              value={offer.plan}
              checked={plan === offer.plan}
              onChange={() => setPlan(offer.plan)}
              aria-invalid={errors.includes("formule") && offer.plan === offers[0]?.plan ? true : undefined}
              aria-describedby={`formule-${offer.plan}-ligne`}
            />
            <span>
              <span className="font-semibold">{fill(t.formule.etiquette, { nom: offer.name, duree: offer.duree })}</span>
              {" : "}
              {offer.priceCents < offer.valueCents
                ? fill(t.formule.prixReduit, { prix: formatCents(offer.priceCents), valeur: formatCents(offer.valueCents) })
                : formatCents(offer.priceCents)}
              <span id={`formule-${offer.plan}-ligne`} className="block text-legende">
                {offer.plan === NIGHT_PASS_CHOICE
                  ? t.formule.ligneNuit
                  : fill(t.formule.ligneAbonnement, { duree: offer.duree })}
              </span>
            </span>
          </label>
        ))}
        {errors.includes("formule") ? <FieldError role="alert">{t.erreurs.formule}</FieldError> : null}
      </fieldset>

      <h2 className="font-display text-h3 text-texte"><KeepWords text={t.champs.titre} /></h2>
      <Field
        name="nom"
        label={t.champs.nom}
        error={errors.includes("nom") ? t.erreurs.nom : undefined}
        autoComplete="name"
        maxLength={GIFT_CARD_NAME_MAX}
        required
      />
      <Field
        name="email"
        label={t.champs.email}
        help={t.champs.emailAide}
        error={errors.includes("email") ? t.erreurs.email : undefined}
        type="email"
        autoComplete="off"
        required
      />
      <div className="flex flex-col gap-2">
        <label htmlFor="champ-message" className="text-corps font-semibold text-texte">
          {t.champs.message}
        </label>
        <Textarea
          id="champ-message"
          name="message"
          rows={4}
          maxLength={GIFT_CARD_MESSAGE_MAX}
          aria-invalid={errors.includes("message") ? true : undefined}
          aria-describedby="champ-message-aide"
        />
        <p id="champ-message-aide" className="px-6 text-legende text-texte">
          {t.champs.messageAide}
        </p>
        {errors.includes("message") ? <FieldError role="alert">{t.erreurs.message}</FieldError> : null}
      </div>

      {refusal?.generique ? <FieldError role="alert">{t.erreurs.generique}</FieldError> : null}
      <BlockingCount count={errors.length} />
      <Button type="submit" disabled={busy} className="self-start">
        {busy ? t.payerEnCours : chosen ? fill(t.payer, { prix: formatCents(chosen.priceCents) }) : fill(t.payer, { prix: "" }).trim()}
      </Button>
      <p className="text-legende text-texte">{fill(t.validite, { mois: String(GIFT_CARD_VALIDITY_MONTHS) })}</p>
    </form>
  )
}

export { GiftCardForm }
