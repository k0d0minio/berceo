import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { admin } from "@/content/admin"
import { fill, words } from "@/content/locale"
import { formatDate } from "@/lib/demandes/format"
import type { AdminPayment } from "@/lib/paiements/payments"
import { effectiveStatus, eurosFromCents, isRefundable } from "@/lib/paiements/rules"

import { RefundButton } from "./refund-button"
import { rateAmount } from "@/lib/reservations/format";

const day = new Intl.DateTimeFormat("fr-BE", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Brussels" })
const date = new Intl.DateTimeFormat("fr-BE", { dateStyle: "short", timeZone: "Europe/Brussels" })

/*
 * Every fee, newest first (D-93): when the Checkout opened, the family, the
 * professional, the night, the rate, the fee, the status (an open Checkout
 * past its expiry reads « Abandonnés », D-92), Stripe's PaymentIntent id and,
 * for a refund, its date and reason. A fee the professional's cancellation
 * left unrefunded is marked « À rembourser » (D-162, D-164). A fee the
 * founders' table turned into a credit is marked so, and offers no refund
 * (annulations-table). Any other paid fee offers « Rembourser les frais »
 * (D-101); nothing else on this page changes a payment. The fee names the
 * part a Berceo credit paid (credits-au-paiement).
 */
function PaymentsTable({ rows, now }: { rows: AdminPayment[]; now: Date }) {
  const p = words(admin).paiements
  const euros = (cents: number) => fill(p.montant, { montant: eurosFromCents(cents) })

  return (
    <div className="rounded-carte bg-blanc p-4 md:p-6">
      <Table className="text-corps text-texte">
        <TableHeader>
          <TableRow>
            <TableHead>{p.colonnes.date}</TableHead>
            <TableHead>{p.colonnes.famille}</TableHead>
            <TableHead>{p.colonnes.professionnelle}</TableHead>
            <TableHead>{p.colonnes.nuit}</TableHead>
            <TableHead>{p.colonnes.tarif}</TableHead>
            <TableHead>{p.colonnes.frais}</TableHead>
            <TableHead>{p.colonnes.statut}</TableHead>
            <TableHead>{p.colonnes.reference}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => {
            const status = effectiveStatus(row, now)
            const family = row.family ?? p.inconnu
            return (
              <TableRow key={row.id} className="align-top">
                <TableCell>{day.format(row.createdAt)}</TableCell>
                <TableCell>{family}</TableCell>
                <TableCell>{row.professional ?? p.inconnu}</TableCell>
                <TableCell>{formatDate(row.nightDate)}</TableCell>
                <TableCell>{fill(p.montant, { montant: rateAmount(row.nightRateEur) })}</TableCell>
                <TableCell className="whitespace-normal">
                  {euros(row.amountCents)}
                  {row.creditCents > 0 ? (
                    <span className="block text-legende">{fill(p.dontCredit, { montant: euros(row.creditCents) })}</span>
                  ) : null}
                </TableCell>
                <TableCell className="whitespace-normal">
                  <span className="font-semibold">{p.statuts[status]}</span>
                  {row.refundedAt && row.refundReason ? (
                    <span className="block max-w-xs text-legende">
                      {fill(p.rembourse, { date: date.format(row.refundedAt), raison: p.raisons[row.refundReason] })}
                    </span>
                  ) : null}
                  {row.toRefund ? (
                    <span className="mt-2 block max-w-xs">
                      <span className="block font-semibold">{p.aRembourser}</span>
                      <span className="block text-legende">{p.aRembourserDetail}</span>
                    </span>
                  ) : null}
                  {row.credited ? <span className="mt-2 block max-w-xs font-semibold">{p.devenusCredit}</span> : null}
                  {isRefundable(status) && !row.credited ? (
                    <div className="mt-2">
                      <RefundButton
                        paymentId={row.id}
                        family={family}
                        amount={row.amountCents > row.creditCents ? euros(row.amountCents - row.creditCents) : null}
                        credit={row.creditCents > 0 ? euros(row.creditCents) : undefined}
                        toRefund={row.toRefund}
                      />
                    </div>
                  ) : null}
                </TableCell>
                <TableCell className="font-mono text-legende break-all">{row.stripePaymentIntentId ?? ""}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

export { PaymentsTable }
