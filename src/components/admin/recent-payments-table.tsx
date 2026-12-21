import Link from "next/link"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { admin } from "@/content/admin"
import { fill, words } from "@/content/locale"
import type { RecentPayment } from "@/lib/admin/accounts"
import { NO_VALUE } from "@/lib/admin/format"
import { fullName } from "@/lib/admin/journal"
import { adminUserPath } from "@/lib/admin/paths"
import { eurosFromCents } from "@/lib/paiements/rules"

const date = new Intl.DateTimeFormat("fr-BE", { dateStyle: "short", timeZone: "Europe/Brussels" })

/*
 * The payments the overview's « Paiements récents » counts: night passes and
 * registration fees paid in the last 7 days, newest first (JAM-1014).
 */
function RecentPaymentsTable({ rows }: { rows: RecentPayment[] }) {
  const p = words(admin).paiements
  const t = p.recents

  return (
    <div className="rounded-carte bg-blanc p-4 md:p-6">
      <Table className="text-corps text-texte">
        <TableHeader>
          <TableRow>
            <TableHead>{t.colonnes.date}</TableHead>
            <TableHead>{t.colonnes.payeur}</TableHead>
            <TableHead>{t.colonnes.type}</TableHead>
            <TableHead>{t.colonnes.montant}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={`${row.kind}-${row.id}`}>
              <TableCell>{date.format(row.paidAt)}</TableCell>
              <TableCell>
                {row.user ? (
                  <Link href={adminUserPath(row.user.id)} className="text-texte underline underline-offset-4">
                    {fullName(row.user)}
                  </Link>
                ) : (
                  p.inconnu
                )}
              </TableCell>
              <TableCell>{t.types[row.kind]}</TableCell>
              <TableCell>
                {row.amountTotal === null ? NO_VALUE : fill(p.montant, { montant: eurosFromCents(row.amountTotal) })}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export { RecentPaymentsTable }
