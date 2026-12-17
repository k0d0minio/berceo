import Link from "next/link"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { admin } from "@/content/admin"
import { fill, words } from "@/content/locale"
import { fullName } from "@/lib/admin/journal"
import { adminUserPath } from "@/lib/admin/paths"
import type { PaidRegistrationFee } from "@/lib/frais-inscription/fees"
import { eurosFromCents } from "@/lib/paiements/rules"
import { NO_VALUE } from "@/lib/admin/format"

const date = new Intl.DateTimeFormat("fr-BE", { dateStyle: "short", timeZone: "Europe/Brussels" })

/*
 * The registration fees professionals paid (JAM-630): the day of the payment,
 * the professional, linked to her account page, and the amount.
 */
function RegistrationFeesTable({ rows }: { rows: PaidRegistrationFee[] }) {
  const a = words(admin)
  const t = a.fraisInscription

  return (
    <div className="rounded-carte bg-blanc p-4 md:p-6">
      <Table className="text-corps text-taupe">
        <TableHeader>
          <TableRow>
            <TableHead>{t.colonnes.date}</TableHead>
            <TableHead>{t.colonnes.professionnelle}</TableHead>
            <TableHead>{t.colonnes.montant}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{date.format(row.paidAt)}</TableCell>
              <TableCell>
                <Link href={adminUserPath(row.userId)} className="text-taupe underline underline-offset-4">
                  {fullName(row)}
                </Link>
              </TableCell>
              <TableCell>
                {row.amountTotal === null
                  ? NO_VALUE
                  : fill(a.paiements.montant, { montant: eurosFromCents(row.amountTotal) })}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export { RegistrationFeesTable }
