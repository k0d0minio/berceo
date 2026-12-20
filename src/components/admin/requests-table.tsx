import { Fragment } from "react"
import Link from "next/link"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { admin } from "@/content/admin"
import { demandes } from "@/content/demandes"
import { fill, words } from "@/content/locale"
import type { AdminRequestRow } from "@/lib/admin/lists"
import { adminBookingPath, adminUserPath } from "@/lib/admin/paths"
import { formatDate, formatTime, placeLine } from "@/lib/demandes/format"
import { displayStatus } from "@/lib/demandes/rules"
import { agreedStartLine } from "@/lib/reservations/format"

/*
 * Every care request (back-office-admin): the night, the commune, the family
 * (opening her account), the urgent flag, how many answered, and the state the
 * spaces show. A request with the family's optional reason gets « Motif de la
 * famille » under its row, folded (demande-motif-facultatif). On a phone the
 * table scrolls inside its card.
 */
function RequestsTable({ rows, now }: { rows: AdminRequestRow[]; now: Date }) {
  const t = words(admin).demandes
  const statuts = words(demandes).statuts
  const r = words(admin).reservations

  return (
    <div className="rounded-carte bg-blanc p-4 md:p-6">
      <Table className="text-corps text-taupe">
        <TableHeader>
          <TableRow>
            <TableHead>{t.colonnes.nuit}</TableHead>
            <TableHead>{t.colonnes.commune}</TableHead>
            <TableHead>{t.colonnes.famille}</TableHead>
            <TableHead>{t.colonnes.reponses}</TableHead>
            <TableHead>{t.colonnes.etat}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <Fragment key={row.id}>
              <TableRow className={row.reason ? "border-b-0" : undefined}>
                <TableCell>
                  {row.status === "attribuee" && row.bookingId ? (
                    <Link href={adminBookingPath(row.bookingId)} className="text-taupe underline underline-offset-4">
                      {fill(t.nuit, { date: formatDate(row.nightDate), heure: formatTime(row.startTime) })}
                    </Link>
                  ) : (
                    fill(t.nuit, { date: formatDate(row.nightDate), heure: formatTime(row.startTime) })
                  )}
                  {/* Booked at a start the professional proposed (JAM-306): the family's own start, as a record. */}
                  {agreedStartLine(row) ? <span className="block text-legende">{agreedStartLine(row)}</span> : null}
                  {row.urgent ? <span className="block text-legende font-semibold">{t.urgente}</span> : null}
                </TableCell>
                <TableCell>{placeLine(row.postcode, row.locality)}</TableCell>
                <TableCell>
                  <Link href={adminUserPath(row.familyUserId)} className="text-taupe underline underline-offset-4">
                    {row.family}
                  </Link>
                  {row.familySuspended ? <span className="block text-legende font-semibold">{r.suspendu}</span> : null}
                </TableCell>
                <TableCell>{row.answers}</TableCell>
                <TableCell>{statuts[displayStatus(row, now)]}</TableCell>
              </TableRow>
              {row.reason ? (
                <TableRow>
                  <TableCell colSpan={5} className="pt-0">
                    <details>
                      <summary className="cursor-pointer text-legende font-semibold text-taupe">{t.motif}</summary>
                      <p className="max-w-2xl pt-2 whitespace-pre-line break-words">{row.reason}</p>
                    </details>
                  </TableCell>
                </TableRow>
              ) : null}
            </Fragment>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export { RequestsTable }
