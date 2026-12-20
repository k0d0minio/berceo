import { CommuneQr } from "@/components/admin/commune-qr"
import { CommuneShare } from "@/components/admin/commune-share"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { admin } from "@/content/admin"
import { words } from "@/content/locale"
import type { CommuneRow } from "@/lib/admin/communes"

/*
 * The founders' communes (JAM-361): the name, the postcodes, the number of
 * validated professionals who serve the commune, and its share area with the
 * QR code of the link. A count
 * only: no name of a family or of a professional. On a phone the table scrolls
 * inside its card; the page never does.
 */
function CommunesTable({ rows }: { rows: CommuneRow[] }) {
  const t = words(admin).communes

  return (
    <>
      <ul className="flex flex-col gap-3 sm:hidden">
        {rows.map((row) => (
          <li key={row.ins} className="flex flex-col gap-2 rounded-carte bg-blanc p-4 text-corps text-taupe">
            <p className="font-semibold">{row.name}</p>
            <p>
              <span className="font-semibold">{t.colonnes.codesPostaux}</span>
              {" : "}
              {row.postcodes.join(", ")}
            </p>
            <p>
              <span className="font-semibold">{t.colonnes.professionnelles}</span>
              {" : "}
              {row.professionals}
            </p>
            <CommuneShare commune={row.name} url={row.shareUrl}>
              <CommuneQr commune={row.name} slug={row.slug} />
            </CommuneShare>
          </li>
        ))}
      </ul>
    <div className="hidden rounded-carte bg-blanc p-4 sm:block md:p-6">
      <Table className="text-corps text-taupe">
        <TableHeader>
          <TableRow>
            <TableHead>{t.colonnes.commune}</TableHead>
            <TableHead>{t.colonnes.codesPostaux}</TableHead>
            <TableHead>{t.colonnes.professionnelles}</TableHead>
            <TableHead>{t.colonnes.lien}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.ins}>
              <TableCell className="align-top font-semibold">{row.name}</TableCell>
              <TableCell className="max-w-56 align-top whitespace-normal">{row.postcodes.join(", ")}</TableCell>
              <TableCell className="align-top">{row.professionals}</TableCell>
              <TableCell className="align-top whitespace-normal">
                <CommuneShare commune={row.name} url={row.shareUrl}>
                  <CommuneQr commune={row.name} slug={row.slug} />
                </CommuneShare>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
    </>
  )
}

export { CommunesTable }
