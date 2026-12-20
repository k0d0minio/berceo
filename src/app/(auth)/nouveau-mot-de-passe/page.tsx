import type { Metadata } from "next";
import Link from "next/link";

import { setNewPassword } from "@/app/(auth)/actions";
import { FormMessage } from "@/components/auth/field";
import { AuthPage } from "@/components/auth/auth-page";
import { Button } from "@/components/ui/button";
import { NewPasswordForm } from "@/components/auth/password-forms";
import { comptes } from "@/content/comptes";
import { words } from "@/content/locale";

const t = words(comptes);

export const metadata: Metadata = {
  title: t.meta.nouveauMotDePasse,
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/* Where the reset e-mail's link lands: the token rides in the URL. */
export default async function NouveauMotDePassePage({
  searchParams,
}: PageProps<"/nouveau-mot-de-passe">) {
  const token = (await searchParams).token;
  const valid = typeof token === "string" && token !== "";

  return (
    <AuthPage title={valid ? t.nouveauMotDePasse.title : t.nouveauMotDePasse.lienIncomplet}>
      {valid ? (
        <NewPasswordForm action={setNewPassword.bind(null, token)} />
      ) : (
        <div className="flex flex-col gap-6">
          <FormMessage>{t.nouveauMotDePasse.lienIncompletTexte}</FormMessage>
          <Button asChild className="self-start text-texte">
            <Link href="/mot-de-passe-oublie">{t.nouveauMotDePasse.nouveauLien}</Link>
          </Button>
        </div>
      )}
    </AuthPage>
  );
}
