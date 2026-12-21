"use client"

import * as React from "react"
import { useTransition } from "react"

import {
  contactAction,
  deleteAction,
  reactivateAction,
  reverificationAction,
  suspendAction,
} from "@/app/(portail)/admin/utilisateurs/actions"
import { FieldError, FormMessage } from "@/components/auth/field"
import { Button } from "@/components/ui/button"
import { DeleteDialog } from "@/components/compte/delete-dialog"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Input } from "@/components/ui/input"
import { admin } from "@/content/admin"
import { fill, words } from "@/content/locale"
import type { GardeLine } from "@/lib/admin/format"
import {
  CONTACT_MESSAGE_MAX,
  CONTACT_SUBJECT_MAX,
  checkContact,
  checkReason,
  REASON_MAX,
  type AccountRefusal,
  type ContactError,
  type ReasonError,
} from "@/lib/admin/rules"
import { Textarea } from "@/components/ui/textarea"

/*
 * The guide's actions on an account (« Contacter l'utilisateur », « Suspendre
 * le compte » or « Réactiver le compte », « Supprimer le compte »), each
 * behind a confirmation that shows the person's name (the guide; D-24: red
 * for the sensitive answer, green for the confirming one). Suspending lists
 * the gardes it leaves standing (D-134); deleting asks for her last name
 * (D-136). Every rule is checked here for a quick answer and again on the
 * server; the result is said above the buttons.
 */
function AccountActions({
  userId,
  name,
  lastName,
  suspended,
  deleteBlocked,
  upcoming,
  reverification,
}: {
  userId: string
  /** « Prénom Nom », for every dialog. */
  name: string
  lastName: string
  suspended: boolean
  /** Why « Supprimer le compte » is not offered, or null when it is. */
  deleteBlocked: "nonSuspendu" | "gardesAVenir" | null
  /** Her gardes still standing, one line each with the record line of an adapted schedule (JAM-350), for the suspension dialog. */
  upcoming: GardeLine[]
  /** Her file's last decision when « Demander une nouvelle vérification » is offered (a validated professional), else null (JAM-943). */
  reverification: { reviewedAt: string | null } | null
}) {
  const t = words(admin).actionsCompte
  const c = t.confirmation
  const d = words(admin).decisions
  const [pending, start] = useTransition()
  const [message, setMessage] = React.useState<string | null>(null)

  const run = (act: () => Promise<{ ok: true } | { ok: false; error: AccountRefusal | ReasonError | "introuvable" | "generique" | "nomDifferent" }>, done: string) =>
    start(async () => {
      const result = await act()
      setMessage(result.ok ? done : t.erreurs[result.error])
    })

  return (
    <div className="flex flex-col gap-4">
      {message ? <FormMessage>{message}</FormMessage> : null}
      <div className="flex flex-wrap gap-4">
        <ContactDialog userId={userId} name={name} disabled={pending} onSent={() => setMessage(t.resultats.contacte)} />

        {reverification ? (
          <ReverificationDialog
            name={name}
            disabled={pending}
            onConfirm={(reason) =>
              start(async () => {
                const result = await reverificationAction(userId, reason, {
                  status: "valide",
                  reviewedAt: reverification.reviewedAt,
                })
                if (!result.ok) {
                  setMessage(result.error === "traite" ? d.erreurs.traite : t.erreurs[result.error])
                } else {
                  setMessage(result.email === "echec" ? d.resultats.emailEchec : t.resultats.nouvelleVerification)
                }
              })
            }
          />
        ) : null}

        {suspended ? (
          <ConfirmDialog
            trigger={
              <Button type="button" variant="raye" disabled={pending}>
                {t.reactiver}
              </Button>
            }
            title={fill(c.reactiverTitre, { nom: name })}
            description={fill(c.reactiver, { nom: name })}
            action={{
              label: c.oui,
              tone: "confirmation",
              onSelect: () => run(() => reactivateAction(userId), t.resultats.reactive),
            }}
            cancel={{ label: c.non, tone: "sensible" }}
          />
        ) : (
          <SuspendDialog
            name={name}
            disabled={pending}
            upcoming={upcoming}
            onConfirm={(reason) => run(() => suspendAction(userId, reason), t.resultats.suspendu)}
          />
        )}

        {deleteBlocked ? (
          <div className="flex flex-col gap-1">
            <Button type="button" variant="raye" disabled aria-describedby={`${userId}-suppression`}>
              {t.supprimer}
            </Button>
            <p id={`${userId}-suppression`} className="px-2 text-legende text-texte">
              {t.indisponible[deleteBlocked]}
            </p>
          </div>
        ) : (
          <DeleteDialog
            triggerLabel={t.supprimer}
            title={fill(c.supprimerTitre, { nom: name })}
            description={c.supprimer}
            actionLabel={c.oui}
            cancelLabel={c.non}
            fieldLabel={fill(c.nom, { nom: lastName })}
            mismatchMessage={t.erreurs.nomDifferent}
            lastName={lastName}
            disabled={pending}
            onConfirm={(typed) => run(() => deleteAction(userId, typed), t.resultats.supprime)}
          />
        )}
      </div>
    </div>
  )
}

/** « Demander une nouvelle vérification »: a reason first, since she is told it; « Oui, confirmer » waits for one (JAM-943). */
function ReverificationDialog({
  name,
  disabled,
  onConfirm,
}: {
  name: string
  disabled: boolean
  onConfirm: (reason: string) => void
}) {
  const t = words(admin).actionsCompte
  const c = t.confirmation
  const id = React.useId()
  const [reason, setReason] = React.useState("")
  const empty = !checkReason(reason, REASON_MAX).ok

  return (
    <ConfirmDialog
      trigger={
        <Button type="button" variant="raye" disabled={disabled}>
          {t.nouvelleVerification}
        </Button>
      }
      onOpenChange={(open) => {
        if (!open) setReason("")
      }}
      title={fill(c.nouvelleVerificationTitre, { nom: name })}
      description={fill(c.nouvelleVerification, { nom: name })}
      action={{
        label: c.oui,
        tone: "sensible",
        disabled: empty,
        onSelect: (event) => {
          if (empty) {
            event.preventDefault()
            return
          }
          onConfirm(reason)
          setReason("")
        },
      }}
      cancel={{ label: c.non, tone: "confirmation" }}
    >
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-motif`} className="text-corps font-semibold text-texte">
          {c.suspendreMotif}
        </label>
        <Textarea
          id={`${id}-motif`}
          rows={4}
          maxLength={REASON_MAX}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          aria-describedby={`${id}-aide`}
        />
        <p id={`${id}-aide`} className="px-6 text-legende text-texte">
          {c.suspendreMotifAide}
        </p>
      </div>
    </ConfirmDialog>
  )
}

/** « Suspendre le compte »: a reason first, since she is told it; « Oui, confirmer » waits for one (JAM-942). */
function SuspendDialog({
  name,
  disabled,
  upcoming,
  onConfirm,
}: {
  name: string
  disabled: boolean
  upcoming: GardeLine[]
  onConfirm: (reason: string) => void
}) {
  const t = words(admin).actionsCompte
  const c = t.confirmation
  const id = React.useId()
  const [reason, setReason] = React.useState("")
  const empty = !checkReason(reason, REASON_MAX).ok

  return (
    <ConfirmDialog
      trigger={
        <Button type="button" variant="raye" disabled={disabled}>
          {t.suspendre}
        </Button>
      }
      onOpenChange={(open) => {
        if (!open) setReason("")
      }}
      title={fill(c.suspendreTitre, { nom: name })}
      description={fill(c.suspendre, { nom: name })}
      action={{
        label: c.oui,
        tone: "sensible",
        disabled: empty,
        onSelect: (event) => {
          if (empty) {
            event.preventDefault()
            return
          }
          onConfirm(reason)
          setReason("")
        },
      }}
      cancel={{ label: c.non, tone: "confirmation" }}
    >
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-motif`} className="text-corps font-semibold text-texte">
          {c.suspendreMotif}
        </label>
        <Textarea
          id={`${id}-motif`}
          rows={4}
          maxLength={REASON_MAX}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          aria-describedby={`${id}-aide`}
        />
        <p id={`${id}-aide`} className="px-6 text-legende text-texte">
          {c.suspendreMotifAide}
        </p>
      </div>
      {upcoming.length > 0 ? (
        <div className="flex flex-col gap-2 text-corps text-texte">
          <p className="font-semibold">{c.suspendreGardes}</p>
          <ul className="flex list-disc flex-col gap-1 pl-6">
            {upcoming.map(({ line, record }) => (
              <li key={line}>
                {line}
                {record ? <span className="block text-legende">{record}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </ConfirmDialog>
  )
}

/** « Contacter l'utilisateur »: a subject and a message, checked here and on the server (D-138). */
function ContactDialog({
  userId,
  name,
  disabled,
  onSent,
}: {
  userId: string
  name: string
  disabled: boolean
  onSent: () => void
}) {
  const t = words(admin).actionsCompte
  const k = t.contact
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  const [subject, setSubject] = React.useState("")
  const [message, setMessage] = React.useState("")
  const [errors, setErrors] = React.useState<Partial<Record<"subject" | "message", ContactError>>>({})
  const [failure, setFailure] = React.useState<string | null>(null)
  const [sending, start] = useTransition()
  // One key per message: a second click, or a retry, never sends it twice.
  const [sendId, setSendId] = React.useState(() => crypto.randomUUID())

  const send = (event: React.MouseEvent<HTMLButtonElement>) => {
    // The dialog stays open until the server says the e-mail left.
    event.preventDefault()
    const checked = checkContact({ subject, message })
    if (!checked.ok) {
      setErrors(checked.errors)
      return
    }
    setErrors({})
    start(async () => {
      const result = await contactAction(userId, checked.value, sendId)
      if (result.ok) {
        setOpen(false)
        setSubject("")
        setMessage("")
        setFailure(null)
        setSendId(crypto.randomUUID())
        onSent()
      } else if ("errors" in result) {
        setErrors(result.errors)
      } else {
        setFailure(t.erreurs[result.error])
      }
    })
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) {
          setErrors({})
          setFailure(null)
        }
      }}
      trigger={
        <Button type="button" disabled={disabled}>
          {t.contacter}
        </Button>
      }
      title={fill(k.titre, { nom: name })}
      description={k.description}
      action={{ label: k.envoyer, tone: "confirmation", onSelect: sending ? (event) => event.preventDefault() : send }}
      cancel={{ label: k.annuler, tone: "sensible" }}
    >
      <div className="flex flex-col gap-4">
        {failure ? <FormMessage>{failure}</FormMessage> : null}
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-objet`} className="text-corps font-semibold text-texte">
            {k.objet}
          </label>
          <Input
            id={`${id}-objet`}
            value={subject}
            maxLength={CONTACT_SUBJECT_MAX}
            onChange={(event) => setSubject(event.target.value)}
            aria-invalid={errors.subject ? true : undefined}
            aria-describedby={errors.subject ? `${id}-objet-erreur` : undefined}
          />
          {errors.subject ? (
            <FieldError id={`${id}-objet-erreur`} role="alert">
              {k.erreurs[errors.subject]}
            </FieldError>
          ) : null}
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-message`} className="text-corps font-semibold text-texte">
            {k.message}
          </label>
          <Textarea
            id={`${id}-message`}
            rows={8}
            maxLength={CONTACT_MESSAGE_MAX}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={[`${id}-aide`, errors.message ? `${id}-message-erreur` : ""].filter(Boolean).join(" ")}
          />
          <p id={`${id}-aide`} className="px-6 text-legende text-texte">
            {k.messageAide}
          </p>
          {errors.message ? (
            <FieldError id={`${id}-message-erreur`} role="alert">
              {k.erreurs[errors.message]}
            </FieldError>
          ) : null}
        </div>
      </div>
    </ConfirmDialog>
  )
}

export { AccountActions }
