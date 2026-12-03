"use client"

import * as React from "react"
import { useTransition } from "react"

import { signOut } from "@/app/(auth)/actions"
import { deleteOwnAction, pauseOwnAction, type OwnActState } from "@/app/(portail)/espace/compte/actions"
import { FormMessage } from "@/components/auth/field"
import { SignOutDialog } from "@/components/shell/sign-out-dialog"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Input } from "@/components/ui/input"
import { comptes } from "@/content/comptes"
import { fill, words } from "@/content/locale"
import { confirmsLastName } from "@/lib/admin/rules"
import { KeepWords } from "@/components/ui/keep-words"

/*
 * « Mon compte » (JAM-651), at the bottom of the profile page in both spaces:
 * sign out, pause the account, delete it. Each act asks first (D-24: red for
 * the sensitive answer, green for the one that changes nothing); the deletion
 * asks for her last name, as the founders' does (D-136). A done act ends on the
 * sign-in page, which says what happened; a refused one is said above the
 * buttons.
 */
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
    <section aria-labelledby="mon-compte" className="flex max-w-2xl flex-col gap-4 rounded-carte bg-blanc px-6 py-6">
      <h2 id="mon-compte" className="font-display text-h2 text-taupe">
        <KeepWords text={t.titre} />
      </h2>
      <p className="text-corps text-taupe">{t.intro}</p>
      {message ? <FormMessage>{message}</FormMessage> : null}
      <div className="flex flex-wrap gap-4">
        <SignOutDialog onSignOut={signOut} variant="blanc" />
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
          side={side}
          lastName={lastName}
          disabled={pending}
          onConfirm={(typed) => run(() => deleteOwnAction(typed))}
        />
      </div>
    </section>
  )
}

/** « Supprimer mon compte »: stays open until her last name is typed as it is on the account. */
function DeleteDialog({
  side,
  lastName,
  disabled,
  onConfirm,
}: {
  side: "famille" | "professionnelle"
  lastName: string
  disabled: boolean
  onConfirm: (typed: string) => void
}) {
  const t = words(comptes).monCompte
  const c = t.confirmation
  const id = React.useId()
  const [typed, setTyped] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)

  return (
    <ConfirmDialog
      trigger={
        <Button type="button" variant="raye" disabled={disabled}>
          {t.supprimer}
        </Button>
      }
      title={c.supprimerTitre}
      description={side === "famille" ? c.supprimerFamille : c.supprimerProfessionnelle}
      onOpenChange={(open) => {
        if (!open) {
          setError(null)
          setTyped("")
        }
      }}
      action={{
        label: c.supprimerOui,
        tone: "sensible",
        onSelect: (event) => {
          if (!confirmsLastName(typed, lastName)) {
            event.preventDefault()
            setError(t.erreurs.nomDifferent)
            return
          }
          onConfirm(typed)
        },
      }}
      cancel={{ label: c.non, tone: "confirmation" }}
    >
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-nom`} className="text-corps font-semibold text-taupe">
          {fill(c.nom, { nom: lastName })}
        </label>
        <Input
          id={`${id}-nom`}
          value={typed}
          autoComplete="off"
          onChange={(event) => setTyped(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-erreur` : undefined}
        />
        {error ? (
          <p id={`${id}-erreur`} role="alert" className="px-6 text-legende font-semibold text-destructive">
            {error}
          </p>
        ) : null}
      </div>
    </ConfirmDialog>
  )
}

export { AccountBlock }
