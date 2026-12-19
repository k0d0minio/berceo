import * as React from "react"

import { PasswordInput } from "@/components/auth/password-input"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { comptes } from "@/content/comptes"
import { fill, words } from "@/content/locale"
import { cn } from "@/lib/utils"

/*
 * One labelled field of the account forms: the label above, the DA's capsule
 * input, the guide's helper line under it, and the error, if any, tied to the
 * input for screen readers (aria-invalid, aria-describedby). A field that
 * blocks the form shows in red: its border and its message (onboarding-retour-1,
 * the founders' feedback, which bends D-24 for form errors). A password field
 * gets the button that shows or hides the typed text (JAM-583).
 */
function Field({
  name,
  label,
  help,
  error,
  type,
  showLabel,
  hideLabel,
  suffix,
  ...input
}: React.ComponentProps<typeof Input> & {
  /** The names of a password field's button, when the default does not tell it from another field's. */
  showLabel?: string
  hideLabel?: string
  name: string
  label: string
  help?: string
  error?: string
  /** A unit shown at the end of the input, such as « % » or « € ». */
  suffix?: string
}) {
  const id = `champ-${name}`
  const helpId = help ? `${id}-aide` : undefined
  const errorId = error ? `${id}-erreur` : undefined
  const a11y = {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": [helpId, errorId].filter(Boolean).join(" ") || undefined,
  }

  return (
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {type === "password" ? (
        <PasswordInput id={id} name={name} showLabel={showLabel} hideLabel={hideLabel} {...a11y} {...input} />
      ) : suffix ? (
        <div className="relative">
          <Input id={id} name={name} type={type} {...a11y} {...input} className="pr-14 text-texte placeholder:text-texte/80" />
          <span aria-hidden className="pointer-events-none absolute inset-y-0 right-6 flex items-center text-champ text-texte">
            {suffix}
          </span>
        </div>
      ) : (
        <Input id={id} name={name} type={type} {...a11y} {...input} className="text-texte placeholder:text-texte/80" />
      )}
      {help ? (
        <p id={helpId} className="px-6 text-legende text-texte">
          {help}
        </p>
      ) : null}
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
    </div>
  )
}

/** The label of every field of the forms: Field, TextareaField and the fields that cannot use them. */
function FieldLabel({ className, ...props }: React.ComponentProps<"label">) {
  return <label className={cn("text-corps font-semibold text-texte", className)} {...props} />
}

/**
 * Field's twin for long text: the same label, help line and error, around a
 * Textarea. `intro` is a help line above the box, `children` more lines
 * under it (a counter, a status), before the error.
 */
function TextareaField({
  name,
  label,
  intro,
  help,
  error,
  children,
  className,
  ...input
}: React.ComponentProps<typeof Textarea> & {
  name: string
  label: string
  intro?: React.ReactNode
  help?: React.ReactNode
  error?: string
  children?: React.ReactNode
}) {
  const id = `champ-${name}`
  const introId = intro ? `${id}-intro` : undefined
  const helpId = help ? `${id}-aide` : undefined
  const errorId = error ? `${id}-erreur` : undefined
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {intro ? (
        <p id={introId} className="px-6 text-legende text-texte">
          {intro}
        </p>
      ) : null}
      <Textarea
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={[introId, helpId, errorId].filter(Boolean).join(" ") || undefined}
        {...input}
        className={cn("text-texte placeholder:text-texte/80", className)}
      />
      {help ? (
        <p id={helpId} className="px-6 text-legende text-texte">
          {help}
        </p>
      ) : null}
      {children}
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
    </div>
  )
}

/** The red message under a field that blocks the form. */
function FieldError({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("px-6 text-legende font-semibold text-destructive", className)} {...props} />
}

/**
 * A message for the whole form, read out when it appears. Plain taupe text
 * with a thin bar on its left: it must not look like a capsule field.
 */
function FormMessage({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="border-l-4 border-solid border-taupe py-1 pl-4 text-corps text-texte">
      {children}
    </p>
  )
}

/** The line above the buttons: how many fields block the form. Nothing when none does. */
function BlockingCount({ count }: { count: number }) {
  if (count === 0) return null
  const t = words(comptes).blocage
  return (
    <p className="text-corps font-semibold text-destructive">
      {count === 1 ? t.un : fill(t.plusieurs, { n: String(count) })}
    </p>
  )
}

/**
 * After a refused submit, scrolls to the form's first blocking field and gives
 * it focus. `refusal` is the action's state: a new object on every answer, so
 * each refusal moves the focus once. A field whose input is hidden (a file
 * slot) or grouped (radios) scrolls its `data-champ` block into view.
 * Client forms only: it runs an effect.
 */
function useFocusFirstBlocking(
  form: React.RefObject<HTMLFormElement | null>,
  refusal: unknown,
  count: number,
) {
  React.useEffect(() => {
    if (count === 0) return
    const field = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')
    if (!field) return
    const block = field.closest<HTMLElement>("[data-champ]") ?? field
    block.scrollIntoView({ block: "center" })
    field.focus({ preventScroll: true })
  }, [form, refusal, count])
}

export { BlockingCount, Field, FieldError, FieldLabel, FormMessage, TextareaField, useFocusFirstBlocking }
