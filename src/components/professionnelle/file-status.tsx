import Link from "next/link";

import { Button } from "@/components/ui/button";
import { comptes } from "@/content/comptes";
import { fill, words } from "@/content/locale";
import { professionnelle } from "@/content/professionnelle";
import { SPACES } from "@/lib/auth/routing";
import type { PendingFile } from "@/lib/professionnelle/pending";

const t = words(comptes);
const p = words(professionnelle);

/**
 * Before her file is validated, the pages that are closed to her say where it
 * stands, with the way back to it (same words as Mon espace). A refused file
 * has no button: it can no longer be modified.
 */
export function FileStatus({ file }: { file: PendingFile }) {
  const { status, held, reviewReason } = file;
  const line =
    status === "refuse"
      ? p.messages.refuse
      : status === "complement_demande"
        ? p.messages.complement
        : held
          ? p.messages.etudiantes
          : t.espaces.professionnelle.enAttente;
  const reason = (status === "refuse" || status === "complement_demande") && reviewReason;
  return (
    <>
      <p className="max-w-2xl text-intro text-taupe">{line}</p>
      {reason ? <p className="max-w-2xl text-corps text-taupe">{fill(p.messages.motif, { motif: reason })}</p> : null}
      {status !== "refuse" ? (
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="blanc">
            <Link href={`${SPACES.professionnel}/profil`}>{p.messages.modifierDossier}</Link>
          </Button>
        </div>
      ) : null}
    </>
  );
}
