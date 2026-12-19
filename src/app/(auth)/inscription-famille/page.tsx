import type { Metadata } from "next";
import Link from "next/link";

import { signUp } from "@/app/(auth)/actions";
import { AuthPage } from "@/components/auth/auth-page";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { abonnements } from "@/content/abonnements";
import { common } from "@/content/common";
import { comptes } from "@/content/comptes";
import { fill, words } from "@/content/locale";
import { familiesOpen } from "@/flags";
import { monthlyLine, planWords } from "@/lib/abonnements/format";
import { isSignupChoice, NIGHT_PASS_CHOICE, PLANS, POPULAR_PLAN } from "@/lib/abonnements/rules";
import { redirectIfSignedIn } from "@/lib/auth/guard";
import { safeReturnPath, SIGN_IN_PATH, withReturn } from "@/lib/auth/routing";

const t = words(comptes);
const a = words(abonnements);
const pages = words(common).pages;

/**
 * The one-night plan, then the four plans of the devis, in the order of
 * `/tarifs` (JAM-581), as the form's radio cards. A subscription of more than
 * one month shows its price per month.
 */
const plans = {
  choices: [
    {
      value: NIGHT_PASS_CHOICE,
      name: a.uneNuit.name,
      duree: fill(a.espace.duree, { duree: a.uneNuit.duree }),
      prix: a.uneNuit.prix,
      parMois: null,
      populaire: false,
    },
    ...PLANS.map((plan) => {
      const { name, duree, prix } = planWords(plan);
      return { value: plan, name, duree: fill(a.espace.duree, { duree }), prix, parMois: monthlyLine(plan), populaire: plan === POPULAR_PLAN };
    }),
  ],
  populaire: a.populaire,
  legende: a.inscription.legende,
  lignes: [a.inscription.donne, a.inscription.suite, a.inscription.codePromo],
};

export const metadata: Metadata = {
  title: t.meta.inscriptionFamille.title,
  description: t.meta.inscriptionFamille.description,
};

export const dynamic = "force-dynamic";

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/*
 * Family sign-up (B-01): the guide's message and hook sentence, then the form,
 * which opens on the one-night plan and the four plans: no account without one
 * (abonnements-inscription-famille). The plan is paid after the e-mail
 * confirmation, on Stripe's Checkout.
 * The URL can carry a way back (`retour`, only a path inside a space): a
 * signed-in visitor goes there at once, and a new family gets there after
 * confirming her e-mail in this browser (D-129).
 */
export default async function InscriptionFamillePage({ searchParams }: PageProps<"/inscription-famille">) {
  const params = await searchParams;
  const retour = safeReturnPath(first(params.retour));
  const chosen = first(params.formule);
  const formule = isSignupChoice(chosen) ? chosen : undefined;
  await redirectIfSignedIn(retour);

  // While families are closed (`families-open` off, JAM-709), no form: a short note and the way to the professional sign-up.
  if (!(await familiesOpen())) {
    return (
      <AuthPage title={t.inscription.famille.fermee.title}>
        <div className="flex flex-col gap-4">
          <p className="text-corps text-texte">{t.inscription.famille.fermee.texte}</p>
          <Link href={pages.inscriptionProfessionnelle.href} className="text-corps text-texte underline">
            {t.inscription.famille.fermee.lien}
          </Link>
        </div>
      </AuthPage>
    );
  }

  return (
    <AuthPage
      title={t.inscription.famille.title}
      intro={[t.inscription.message, t.inscription.famille.accroche, t.inscription.famille.verification]}
    >
      <SignUpForm
        action={signUp.bind(null, "parent", retour)}
        signInHref={withReturn(SIGN_IN_PATH, retour)}
        plans={plans}
        defaultFormule={formule}
      />
    </AuthPage>
  );
}
