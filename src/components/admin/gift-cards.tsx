"use client"

import * as React from "react"
import { useTransition } from "react"

import { setGiftCardPriceAction } from "@/app/(portail)/admin/codes-promo/gift-card-actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { admin } from "@/content/admin"
import { fill, words } from "@/content/locale"
import { formatCents } from "@/lib/abonnements/format"
import type { AdminGiftCard, GiftCardOffer } from "@/lib/abonnements/gift-cards"
import { eurosFromCents } from "@/lib/paiements/rules"

const date = new Intl.DateTimeFormat("fr-BE", { dateStyle: "short", timeZone: "Europe/Brussels" })

/*
 * The gift cards (JAM-961): the cards sold, each with its buyer, plan, price
 * paid, end date and state, then the price of each plan's card, which the
 * founders may lower. An empty price puts the plan's own back.
 */
function GiftCardsTable({ cards }: { cards: AdminGiftCard[] }) {
  const t = words(admin).codesPromo.cartes

  return (
    <div className="rounded-carte bg-blanc p-4 md:p-6">
      <Table className="text-corps text-texte">
        <TableHeader>
          <TableRow>
            <TableHead>{t.colonnes.acheteur}</TableHead>
            <TableHead>{t.colonnes.formule}</TableHead>
            <TableHead>{t.colonnes.prix}</TableHead>
            <TableHead>{t.colonnes.fin}</TableHead>
            <TableHead>{t.colonnes.etat}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cards.map((card) => (
            <TableRow key={card.id} className="align-top">
              <TableCell>
                {card.buyerName}
                {card.buyerEmail ? <span className="block text-legende">{card.buyerEmail}</span> : null}
              </TableCell>
              <TableCell>{card.planName}</TableCell>
              <TableCell>{formatCents(card.amountPaid)}</TableCell>
              <TableCell>{date.format(new Date(card.expiresAt.getTime() - 1))}</TableCell>
              <TableCell className="font-semibold">{t.etats[card.state]}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function PriceRow({ offer }: { offer: GiftCardOffer }) {
  const t = words(admin).codesPromo.cartes
  const [pending, start] = useTransition()
  const [status, setStatus] = React.useState<"ok" | "prix" | "generique" | null>(null)
  const custom = offer.priceCents < offer.valueCents

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const price = String(new FormData(event.currentTarget).get("prix") ?? "")
    start(async () => {
      const result = await setGiftCardPriceAction(offer.plan, price)
      setStatus(result.ok ? "ok" : result.error)
    })
  }

  return (
    <TableRow className="align-top">
      <TableCell>{offer.name}</TableCell>
      <TableCell>{formatCents(offer.valueCents)}</TableCell>
      <TableCell colSpan={2}>
        <form onSubmit={submit} className="flex flex-wrap items-center gap-2" noValidate>
          <Input
            name="prix"
            inputMode="decimal"
            defaultValue={custom ? eurosFromCents(offer.priceCents) : ""}
            aria-label={fill(t.prixChamp, { formule: offer.name })}
            className="max-w-40"
          />
          {custom ? null : <span className="text-legende text-texte">{t.prixDeLaFormule}</span>}
          <Button type="submit" disabled={pending}>
            {t.enregistrer}
          </Button>
          {status ? (
            <p role="status" className="text-legende text-texte">
              {status === "ok" ? t.enregistre : status === "prix" ? t.erreurPrix : t.erreurGenerique}
            </p>
          ) : null}
        </form>
      </TableCell>
    </TableRow>
  )
}

function GiftCardPrices({ offers }: { offers: GiftCardOffer[] }) {
  const t = words(admin).codesPromo.cartes

  return (
    <div className="rounded-carte bg-blanc p-4 md:p-6">
      <Table className="text-corps text-texte">
        <TableHeader>
          <TableRow>
            <TableHead>{t.prixColonnes.formule}</TableHead>
            <TableHead>{t.prixColonnes.valeur}</TableHead>
            <TableHead colSpan={2}>{t.prixColonnes.prix}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {offers.map((offer) => (
            <PriceRow key={offer.plan} offer={offer} />
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export { GiftCardPrices, GiftCardsTable }
