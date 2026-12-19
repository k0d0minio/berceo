import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";

import { resendVerificationFromPage } from "@/app/(auth)/actions";
import { AuthPage } from "@/components/auth/auth-page";
import { Field } from "@/components/auth/field";
import { Button } from "@/components/ui/button";
import { comptes } from "@/content/comptes";
import { words } from "@/content/locale";
import { CONTACT_PATH, contactEnabled } from "@/lib/contact/config";
import { SIGN_IN_PATH } from "@/lib/auth/routing";
import { VERIFICATION_COOKIE } from "@/lib/auth/verification-adresse";

const t = words(comptes);

export const metadata: Metadata = {
  title: t.meta.verification,
  robots: { index: false, follow: false },
};

/*
 * After a sign-up, new or not (D-34: an existing address lands here too, so
 * the form never reveals it). The address comes from a short cookie the
 * sign-up sets, never from the URL. The e-mail's link goes to ./confirmer.
 */
export default async function VerificationEmailPage({ searchParams }: PageProps<"/verification-email">) {
  const params = await searchParams;
  const email = (await cookies()).get(VERIFICATION_COOKIE)?.value;
  const resent = (Array.isArray(params.renvoye) ? params.renvoye[0] : params.renvoye) === "1";

  return (
    <AuthPage title={t.verification.title} intro={[t.verification.texte]}>
      <div className="flex flex-col gap-6">
        {email ? (
          <p className="text-corps text-texte">
            {t.verification.adresse} <strong>{email}</strong>
          </p>
        ) : null}
        <p className="text-corps text-texte">{t.verification.delai}</p>
        <p className="text-corps text-texte">
          {email ? t.verification.aide : t.verification.aideSansAdresse}
        </p>
        <form action={resendVerificationFromPage} noValidate className="flex flex-col gap-6">
          {email ? null : <Field name="email" type="email" label={t.champs.email} autoComplete="email" required />}
          <Button type="submit" className="self-start text-texte">
            {t.connexion.renvoyer}
          </Button>
        </form>
        {resent ? (
          <p role="status" className="text-corps text-texte">
            {t.connexion.renvoye}
          </p>
        ) : null}
        {contactEnabled() ? (
          <Link href={CONTACT_PATH} className="text-corps text-texte underline">
            {t.verification.contact}
          </Link>
        ) : null}
        <Link href={SIGN_IN_PATH} className="text-corps text-texte underline">
          {t.verification.connexion}
        </Link>
      </div>
    </AuthPage>
  );
}
