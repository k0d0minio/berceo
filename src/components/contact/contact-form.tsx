"use client"

import { useActionState, useState } from "react"

import { Field, FormMessage, TextareaField } from "@/components/auth/field"
import { Button } from "@/components/ui/button"
import { contact } from "@/content/contact"
import { fill, words } from "@/content/locale"
import { BRAND_MAX, MESSAGE_MAX, TRAP_FIELD } from "@/lib/contact/rules"
import type { ContactState } from "@/lib/contact/send"

/*
 * The contact form (JAM-327): the name, the e-mail address and the message,
 * the DA's capsule fields and its button on white. A field that blocks the
 * form shows in red. After the send the form gives way to the confirmation;
 * after a failed send, or a message past the send limit (JAM-341), it keeps
 * what was typed. The trap field is off screen
 * and out of the tab order: a person never fills it.
 *
 * The partners' form of « Nos partenaires » (JAM-628) is this form with its
 * own words and one more field, the brand.
 */
/**
 * Whether the note that a paste was cut stays shown after the field changes. The browser cuts the
 * paste at the maximum and then fires the change, so a change keeps the note; only a shorter text
 * clears it.
 */
function keepsCut(cut: boolean, before: number, after: number) {
  return cut && after >= before
}

type FormWords = {
  champs: { nom: string; marque?: string; email: string; message: string; messageAide: string }
  bouton: string
  enCours: string
  confirmation: string
  erreurs: {
    nom: string
    marque?: string
    email: string
    message: string
    messageLong: string
    envoi: string
    limite: string
  }
}

function ContactForm({
  action,
  t = words(contact),
  brand = false,
}: {
  action: (state: ContactState, form: FormData) => Promise<ContactState>
  /** The form's words: the contact form's by default. */
  t?: FormWords
  /** Whether the form asks for the brand (the partners' form). */
  brand?: boolean
}) {
  const [state, submit, pending] = useActionState(action, {})
  const [used, setUsed] = useState(() => [...(state.values?.message ?? "")].length)
  const [cut, setCut] = useState(false)
  // The answer whose e-mail error the visitor has corrected: a new answer is a new object, so it shows again.
  const [emailCleared, setEmailCleared] = useState<ContactState>()
  // The address left badly formed, before any send: the browser's own check of an e-mail field.
  const [emailMalformed, setEmailMalformed] = useState(false)
  const extra = words(contact).champs

  if (state.sent) return <FormMessage>{t.confirmation}</FormMessage>

  const messageError = state.errors?.message ? t.erreurs[state.errors.message] : undefined

  return (
    <form action={submit} onSubmit={() => setCut(false)} noValidate className="flex flex-col gap-6">
      {state.failed ? <FormMessage>{t.erreurs.envoi}</FormMessage> : null}
      {state.limited ? <FormMessage>{t.erreurs.limite}</FormMessage> : null}
      <Field
        name="nom"
        label={t.champs.nom}
        autoComplete="name"
        defaultValue={state.values?.nom}
        error={state.errors?.nom ? t.erreurs.nom : undefined}
        required
      />
      {brand ? (
        <Field
          name="marque"
          label={t.champs.marque ?? ""}
          autoComplete="organization"
          maxLength={BRAND_MAX}
          defaultValue={state.values?.marque}
          error={state.errors?.marque ? t.erreurs.marque : undefined}
          required
        />
      ) : null}
      <Field
        name="email"
        type="email"
        label={t.champs.email}
        autoComplete="email"
        defaultValue={state.values?.email}
        onChange={() => {
          setEmailCleared(state)
          setEmailMalformed(false)
        }}
        onBlur={(event) => setEmailMalformed(event.currentTarget.validity.typeMismatch)}
        error={emailMalformed || (state.errors?.email && emailCleared !== state) ? t.erreurs.email : undefined}
        required
      />
      <TextareaField
        name="message"
        label={t.champs.message}
        rows={6}
        maxLength={MESSAGE_MAX}
        defaultValue={state.values?.message}
        onChange={(event) => {
          const after = [...event.currentTarget.value].length
          setCut((cut) => keepsCut(cut, used, after))
          setUsed(after)
        }}
        onPaste={(event) => {
          // The field stops at the maximum: a paste that goes past it is cut, and the person is told.
          const field = event.currentTarget
          const kept = [...field.value].length - [...field.value.slice(field.selectionStart, field.selectionEnd)].length
          setCut(kept + [...event.clipboardData.getData("text")].length > MESSAGE_MAX)
        }}
        help={t.champs.messageAide}
        error={messageError}
        required
      >
        <p aria-live="polite" className="px-6 text-legende text-texte">
          {fill(extra.messageCompteur, { n: used.toLocaleString("fr-BE") })}
        </p>
        <p role="status" className="px-6 text-legende font-semibold text-texte empty:hidden">
          {cut ? extra.messageCoupe : null}
        </p>
      </TextareaField>
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label>
          {TRAP_FIELD}
          <input type="text" name={TRAP_FIELD} tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? t.enCours : t.bouton}
      </Button>
    </form>
  )
}

export { ContactForm, keepsCut }
