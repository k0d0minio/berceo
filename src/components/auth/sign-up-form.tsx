"use client"

import Link from "next/link"
import { useActionState } from "react"

import type { SignUpState } from "@/app/(auth)/actions"
import { Field, FieldError, FormMessage } from "@/components/auth/field"
import { fieldError, formMessage } from "@/components/auth/messages"
import { Button } from "@/components/ui/button"
import { common } from "@/content/common"
import { comptes } from "@/content/comptes"
import { words } from "@/content/locale"

/*
 * The short sign-up form both roles share (D-21: a professional's account
 * first, onboarding after). The guide's six fields and helper lines, one
 * required consent checkbox linking the two legal pages, "Créer mon compte".
 * Validation is the server's; a refused form keeps what was typed, minus the
 * passwords.
 *
 * The family's form opens on the one-night plan and the four plans
 * (abonnements-inscription-famille, JAM-581):
 * one radio card each, required, and one line on what a plan gives. The
 * professional's form has no `plans` and shows none.
 */

/** One plan's card: its value for the form, and the words the page looked up; `parMois` only for a subscription of more than one month (JAM-581). */
type PlanChoice = { value: string; name: string; duree: string; prix: string; parMois?: string | null; populaire?: boolean }

function SignUpForm({
  action,
  signInHref = "/connexion",
  plans,
  defaultFormule,
}: {
  action: (state: SignUpState, form: FormData) => Promise<SignUpState>
  /** The sign-in link, carrying the way back when the page has one (D-129). */
  signInHref?: string
  /** The plans to pick from, with their legend and the lines under them. Only the family's form. */
  plans?: { choices: readonly PlanChoice[]; populaire: string; legende: string; lignes: readonly string[] }
  /** The plan checked on opening, from the page's address; a refused form's own choice comes first. */
  defaultFormule?: string
}) {
  const [state, submit, pending] = useActionState(action, {})
  const t = words(comptes)
  const pages = words(common).pages
  const e = state.errors ?? {}
  const v = state.values

  return (
    <form action={submit} noValidate className="flex flex-col gap-6">
      {state.message ? <FormMessage>{formMessage(state.message)}</FormMessage> : null}

      {plans ? (
        <fieldset
          className="flex flex-col gap-3"
          aria-describedby={["champ-formule-aide", e.formule ? "champ-formule-erreur" : ""].filter(Boolean).join(" ")}
        >
          <legend className="mb-3 text-h3 font-bold text-texte">{plans.legende}</legend>
          {/* The key re-applies the checked plan after a refused form (React resets it). */}
          <div key={`formule-${v?.formule ?? ""}`} className="grid gap-4 md:grid-cols-2">
            {plans.choices.map((plan) => (
              <label
                key={plan.value}
                className="relative flex cursor-pointer items-start gap-3 rounded-carte border-2 border-perle bg-blanc px-6 py-5 has-[:checked]:border-sauge"
              >
                <input
                  type="radio"
                  name="formule"
                  value={plan.value}
                  defaultChecked={(v?.formule ?? defaultFormule) === plan.value}
                  required
                  aria-invalid={e.formule ? true : undefined}
                  className="mt-1.5 size-5 shrink-0 accent-sauge"
                />
                {plan.populaire ? (
                  <span className="absolute -top-3 left-8 w-fit rounded-full bg-beurre px-3 py-1 text-legende font-semibold text-texte">
                    {plans.populaire}
                  </span>
                ) : null}
                <span className="flex flex-col gap-1">
                  <span className="text-h3 font-bold text-texte">{plan.name}</span>
                  <span className="text-corps text-texte">{plan.duree}</span>
                  <span className="text-corps font-semibold text-texte">{plan.prix}</span>
                  {plan.parMois ? <span className="text-corps text-texte">{plan.parMois}</span> : null}
                </span>
              </label>
            ))}
          </div>
          <div id="champ-formule-aide" className="flex flex-col gap-2">
            {plans.lignes.map((ligne) => (
              <p key={ligne} className="text-corps text-texte">
                {ligne}
              </p>
            ))}
          </div>
          {e.formule ? (
            <FieldError id="champ-formule-erreur" className="px-2">
              {fieldError(e.formule)}
            </FieldError>
          ) : null}
        </fieldset>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2">
        <Field
          name="prenom"
          label={t.champs.prenom}
          autoComplete="given-name"
          defaultValue={v?.prenom}
          error={fieldError(e.prenom)}
          required
        />
        <Field
          name="nom"
          label={t.champs.nom}
          autoComplete="family-name"
          defaultValue={v?.nom}
          error={fieldError(e.nom)}
          required
        />
      </div>
      <Field
        name="email"
        type="email"
        label={t.champs.email}
        autoComplete="email"
        help={t.aides.email}
        defaultValue={v?.email}
        error={fieldError(e.email)}
        required
      />
      <Field
        name="telephone"
        type="tel"
        label={t.champs.telephone}
        autoComplete="tel"
        help={plans ? t.aides.telephoneFamille : t.aides.telephone}
        defaultValue={v?.telephone}
        error={fieldError(e.telephone)}
        required
      />
      <Field
        name="motDePasse"
        type="password"
        label={t.champs.motDePasse}
        autoComplete="new-password"
        help={t.aides.motDePasse}
        error={fieldError(e.motDePasse)}
        required
      />
      <Field
        name="confirmation"
        type="password"
        label={t.champs.confirmation}
        showLabel={t.motDePasseVisible.afficherConfirmationLibelle}
        hideLabel={t.motDePasseVisible.masquerConfirmationLibelle}
        autoComplete="new-password"
        error={fieldError(e.confirmation)}
        required
      />

      <div className="flex flex-col gap-2">
        <label className="flex items-start gap-3 text-corps text-texte">
          <input
            type="checkbox"
            name="consentement"
            required
            aria-invalid={e.consentement ? true : undefined}
            aria-describedby={e.consentement ? "champ-consentement-erreur" : undefined}
            className="case-alignee size-5 shrink-0 accent-sauge"
          />
          <span>
            {t.inscription.consentement.avant}
            <Link href={pages.conditionsGenerales.href} className="text-texte underline">
              {t.inscription.consentement.cgu}
            </Link>
            {t.inscription.consentement.entre}
            <Link href={pages.confidentialite.href} className="text-texte underline">
              {t.inscription.consentement.confidentialite}
            </Link>
            {t.inscription.consentement.apres}
          </span>
        </label>
        {e.consentement ? (
          <FieldError id="champ-consentement-erreur" className="px-8">
            {fieldError(e.consentement)}
          </FieldError>
        ) : null}
      </div>

      <Button type="submit" disabled={pending} className="self-start text-texte">
        {pending ? t.inscription.enCours : t.inscription.bouton}
      </Button>

      <p className="text-corps text-texte">
        {t.inscription.dejaInscrit}{" "}
        <Link href={signInHref} className="text-texte underline">
          {t.inscription.seConnecter}
        </Link>
      </p>
    </form>
  )
}

export { SignUpForm }
