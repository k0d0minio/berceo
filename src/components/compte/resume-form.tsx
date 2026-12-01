"use client"

import { useActionState } from "react"

import { resumeOwnAction } from "@/app/(portail)/espace/compte/actions"
import { FormMessage } from "@/components/auth/field"
import { Button } from "@/components/ui/button"
import { comptes } from "@/content/comptes"
import { words } from "@/content/locale"

/*
 * « Réactiver mon compte » (JAM-651): the one act a paused account's session
 * may do, besides signing out. Done, it opens her space; refused, it says so.
 */
function ResumeForm({ onSignOut }: { onSignOut: () => Promise<void> }) {
  const [state, submit, pending] = useActionState(resumeOwnAction, {})
  const t = words(comptes).pause

  return (
    <div className="flex flex-col gap-6">
      {state.failed ? <FormMessage>{t.erreur}</FormMessage> : null}
      <div className="flex flex-wrap gap-4">
        <form action={submit}>
          <Button type="submit" variant="blanc" disabled={pending}>
            {t.reactiver}
          </Button>
        </form>
        <form action={onSignOut}>
          <Button type="submit" variant="sauge" disabled={pending}>
            {t.deconnecter}
          </Button>
        </form>
      </div>
    </div>
  )
}

export { ResumeForm }
