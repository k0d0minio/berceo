"use client"

import * as React from "react"
import { useTransition } from "react"

import { deleteOwnAction, pauseOwnAction, type OwnActState } from "@/app/(portail)/espace/compte/actions"
import { FormMessage } from "@/components/auth/field"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { comptes } from "@/content/comptes"
import { fill, words } from "@/content/locale"
import { DeleteDialog } from "@/components/compte/delete-dialog"
import { ACCOUNT_PATH } from "@/lib/auth/routing"
import { KeepWords } from "@/components/ui/keep-words"

/*
 * « Mon compte » (JAM-651), at the bottom of the profile page in both spaces:
 * pause the account, delete it (the header's « Se déconnecter » signs out). Each act asks first (D-24: red for
 * the sensitive answer, green for the one that changes nothing); the deletion
 * asks for her last name, as the founders' does (D-136). A done act ends on the
 * sign-in page, which says what happened; a refused one is said above the
 * buttons.
 */
const ACCOUNT_EXPORT_PATH = `${ACCOUNT_PATH}/export`

function AccountBlock({ side, lastName }: { side: "famille" | "professionnelle"; lastName: string }) {
  const t = words(comptes).monCompte
  const c = t.confirmation
  const [pending, start] = useTransition()
  const [message, setMessage] = React.useState<string | null>(null)

  const run = (act: () => Promise<OwnActState>) =>
    start(async () => {
      const result = await act()
      // A done act redirects; only a refusal comes back.
      if (result?.error) setMessage(t.erreurs[result.error])
    })

  return (
    <section aria-labelledby="mon-compte" className="flex max-w-2xl flex-col gap-4 rounded-carte bg-blanc px-6 py-8 md:px-10">
      <h2 id="mon-compte" className="text-h3 font-bold text-taupe">
        <KeepWords text={t.titre} />
      </h2>
      <p className="text-corps text-taupe">{t.intro}</p>
      {message ? <FormMessage>{message}</FormMessage> : null}
      <div className="flex flex-col gap-1">
        <Button asChild variant="raye" className="self-start">
          <a href={ACCOUNT_EXPORT_PATH} download>
            {t.telecharger}
          </a>
        </Button>
        <p className="text-corps text-taupe">{t.telechargerAide}</p>
      </div>
      <div className="flex flex-wrap gap-4">
        <ConfirmDialog
          trigger={
            <Button type="button" variant="raye" disabled={pending}>
              {t.suspendre}
            </Button>
          }
          title={c.suspendreTitre}
          description={side === "famille" ? c.suspendreFamille : c.suspendreProfessionnelle}
          action={{ label: c.suspendreOui, tone: "sensible", onSelect: () => run(pauseOwnAction) }}
          cancel={{ label: c.non, tone: "confirmation" }}
        />
        <DeleteDialog
          triggerLabel={t.supprimer}
          title={c.supprimerTitre}
          description={side === "famille" ? c.supprimerFamille : c.supprimerProfessionnelle}
          actionLabel={c.supprimerOui}
          cancelLabel={c.non}
          fieldLabel={fill(c.nom, { nom: lastName })}
          mismatchMessage={t.erreurs.nomDifferent}
          lastName={lastName}
          disabled={pending}
          onConfirm={(typed) => run(() => deleteOwnAction(typed))}
        />
      </div>
    </section>
  )
}

export { AccountBlock }
