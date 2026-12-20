"use client"

import * as React from "react"
import { useTransition } from "react"

import { startGiftCardAction } from "@/app/(public)/carte-cadeau/actions"
import { Field, FieldError } from "@/components/auth/field"
import { Button } from "@/components/ui/button"
import { KeepWords } from "@/components/ui/keep-words"
import { Textarea } from "@/components/ui/textarea"
import { carteCadeau } from "@/content/carte-cadeau"
import { fill, words } from "@/content/locale"
import { formatCents } from "@/lib/abonnements/format"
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
  const [error, setError] = React.useState<GiftCardFormError | "generique" | null>(null)
  const [pending, start] = useTransition()
  const chosen = offers.find((offer) => offer.plan === plan)

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    start(async () => {
      const result = await startGiftCardAction({
        plan,
        buyerName: String(data.get("nom") ?? ""),
        recipientEmail: String(data.get("email") ?? ""),
        message: String(data.get("message") ?? ""),
      })
      if (result.ok) {
        window.location.assign(result.url)
      } else {
        setError(result.error)
      }
    })
  }

  return (
    <form onSubmit={submit} className="flex max-w-xl flex-col gap-6" noValidate>
      <fieldset className="flex flex-col gap-3">
        <legend className="sr-only">{t.formule.titre}</legend>
        {offers.map((offer) => (
          <label key={offer.plan} className="flex items-center gap-3 text-corps text-texte">
            <input
              type="radio"
              className="accent-sauge"
              name="formule"
              value={offer.plan}
              checked={plan === offer.plan}
              onChange={() => setPlan(offer.plan)}
            />
            <span>
              <span className="font-semibold">{fill(t.formule.etiquette, { nom: offer.name, duree: offer.duree })}</span>
              {" : "}
              {offer.priceCents < offer.valueCents
                ? fill(t.formule.prixReduit, { prix: formatCents(offer.priceCents), valeur: formatCents(offer.valueCents) })
                : formatCents(offer.priceCents)}
            </span>
          </label>
        ))}
        {error === "formule" ? <FieldError role="alert">{t.erreurs.formule}</FieldError> : null}
      </fieldset>

      <h2 className="font-display text-h3 text-texte"><KeepWords text={t.champs.titre} /></h2>
      <Field
        name="nom"
        label={t.champs.nom}
        error={error === "nom" ? t.erreurs.nom : undefined}
        autoComplete="name"
        maxLength={GIFT_CARD_NAME_MAX}
        required
      />
      <Field
        name="email"
        label={t.champs.email}
        help={t.champs.emailAide}
        error={error === "email" ? t.erreurs.email : undefined}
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
          aria-invalid={error === "message" ? true : undefined}
          aria-describedby="champ-message-aide"
        />
        <p id="champ-message-aide" className="px-6 text-legende text-texte">
          {t.champs.messageAide}
        </p>
        {error === "message" ? <FieldError role="alert">{t.erreurs.message}</FieldError> : null}
      </div>

      {error === "generique" ? <FieldError role="alert">{t.erreurs.generique}</FieldError> : null}
      <Button type="submit" disabled={pending} className="self-start">
        {chosen ? fill(t.payer, { prix: formatCents(chosen.priceCents) }) : fill(t.payer, { prix: "" }).trim()}
      </Button>
      <p className="text-legende text-texte">{fill(t.validite, { mois: String(GIFT_CARD_VALIDITY_MONTHS) })}</p>
    </form>
  )
}

export { GiftCardForm }
