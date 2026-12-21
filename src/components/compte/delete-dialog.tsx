"use client"

import * as React from "react"

import { FieldError } from "@/components/auth/field"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Input } from "@/components/ui/input"
import { confirmsLastName } from "@/lib/admin/rules"

/**
 * « Supprimer le compte » / « Supprimer mon compte »: stays open until the last name is typed as it is
 * on the account. The words come from the caller, already filled.
 */
function DeleteDialog({
  triggerLabel,
  title,
  description,
  actionLabel,
  cancelLabel,
  fieldLabel,
  mismatchMessage,
  lastName,
  disabled,
  onConfirm,
}: {
  triggerLabel: string
  title: string
  description: string
  actionLabel: string
  cancelLabel: string
  /** The label of the name field, with the last name already in it. */
  fieldLabel: string
  mismatchMessage: string
  lastName: string
  disabled: boolean
  onConfirm: (typed: string) => void
}) {
  const id = React.useId()
  const [typed, setTyped] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)

  return (
    <ConfirmDialog
      trigger={
        <Button type="button" variant="raye" disabled={disabled}>
          {triggerLabel}
        </Button>
      }
      title={title}
      description={description}
      onOpenChange={(open) => {
        if (!open) {
          setError(null)
          setTyped("")
        }
      }}
      action={{
        label: actionLabel,
        tone: "sensible",
        onSelect: (event) => {
          if (!confirmsLastName(typed, lastName)) {
            event.preventDefault()
            setError(mismatchMessage)
            return
          }
          onConfirm(typed)
        },
      }}
      cancel={{ label: cancelLabel, tone: "confirmation" }}
    >
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-nom`} className="text-corps font-semibold text-texte">
          {fieldLabel}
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
          <FieldError id={`${id}-erreur`} role="alert">
            {error}
          </FieldError>
        ) : null}
      </div>
    </ConfirmDialog>
  )
}

export { DeleteDialog }
