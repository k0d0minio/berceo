import Link from "next/link"

import { DocumentIcon } from "@/components/berceo-icons"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { admin } from "@/content/admin"
import { fill, words } from "@/content/locale"
import { professionnelle } from "@/content/professionnelle"
import type { DocumentKind } from "@/db/schema"
import type { QueueRow } from "@/lib/admin/review"
import { queueStatus } from "@/lib/admin/rules"

const date = new Intl.DateTimeFormat("fr-BE", { dateStyle: "long", timeZone: "Europe/Brussels" })
const KINDS: readonly DocumentKind[] = ["diplome", "attestation_inscription", "photo"]

/*
 * "Dossiers en attente de vérification" (the guide's title and columns):
 * every waiting file, oldest first, each row opening the file through its name
 * and through a visible « Voir le dossier » button (JAM-648). On a phone the
 * table scrolls inside its card; the page never does.
 */
function QueueTable({ rows, studentsAdmitted }: { rows: QueueRow[]; studentsAdmitted: boolean }) {
  const t = words(admin).file
  const unset = words(admin).dossier.nonRenseigne
  const p = words(professionnelle)

  if (rows.length === 0) return <EmptyState icon={DocumentIcon} text={t.vide} />

  return (
    <div className="rounded-carte bg-blanc p-4 md:p-6">
      <Table className="text-corps text-taupe">
        <TableHeader>
          <TableRow>
            <TableHead>{t.colonnes.nom}</TableHead>
            <TableHead>{t.colonnes.profession}</TableHead>
            <TableHead>{t.colonnes.date}</TableHead>
            <TableHead>{t.colonnes.documents}</TableHead>
            <TableHead>{t.colonnes.statut}</TableHead>
            <TableHead>
              <span className="sr-only">{t.colonneAction}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.profileId}>
              <TableCell>
                <Link
                  href={`/admin/dossiers/${row.profileId}`}
                  className="font-semibold text-taupe underline underline-offset-4"
                >
                  {row.firstName} {row.lastName}
                </Link>
              </TableCell>
              <TableCell>{row.profession ? p.professions[row.profession] : ""}</TableCell>
              <TableCell>{row.submittedAt ? date.format(row.submittedAt) : unset}</TableCell>
              <TableCell>
                {KINDS.filter((kind) => row.files[kind])
                  .map((kind) => fill(t.nombre, { document: t.documents[kind], n: String(row.files[kind]) }))
                  .join(", ")}
              </TableCell>
              <TableCell>
                <span className="inline-flex rounded-capsule bg-perle px-3 py-1 text-legende whitespace-nowrap">
                  {t.statuts[queueStatus(row, studentsAdmitted)]}
                </span>
              </TableCell>
              <TableCell>
                <Button asChild variant="blanc">
                  <Link href={`/admin/dossiers/${row.profileId}`}>{t.voir}</Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export { QueueTable }
