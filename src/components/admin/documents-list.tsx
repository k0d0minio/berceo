import { DocumentView } from "@/components/admin/document-view"
import { DocumentIcon } from "@/components/berceo-icons"
import { EmptyState } from "@/components/ui/empty-state"
import { admin } from "@/content/admin"
import { words } from "@/content/locale"

const a = words(admin)

type Qualification = {
  id: string
  fileName: string
  contentType: string
  kind: keyof typeof a.file.documents
}

/* The justificatifs of a professional's file: the empty state, or one DocumentView each. */
export function DocumentsList({ qualifications }: { qualifications: Qualification[] }) {
  if (qualifications.length === 0) {
    return <EmptyState icon={DocumentIcon} text={a.dossier.aucunDocument} />
  }
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {qualifications.map((doc) => (
        <DocumentView
          key={doc.id}
          id={doc.id}
          fileName={doc.fileName}
          contentType={doc.contentType}
          label={a.file.documents[doc.kind]}
        />
      ))}
    </div>
  )
}
