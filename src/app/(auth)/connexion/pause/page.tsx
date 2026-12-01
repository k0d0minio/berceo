import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { signOut } from "@/app/(auth)/actions";
import { AuthPage } from "@/components/auth/auth-page";
import { ResumeForm } from "@/components/compte/resume-form";
import { comptes } from "@/content/comptes";
import { words } from "@/content/locale";
import { currentUser } from "@/lib/auth/current-user";
import { SIGN_IN_PATH } from "@/lib/auth/routing";
import { isOwnPause } from "@/lib/auth/suspension";

const t = words(comptes).pause;

export const metadata: Metadata = {
  title: t.title,
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/*
 * Where the sign-in of an account paused by its own holder lands (JAM-651):
 * she reactivates it, or leaves. Anyone else goes to sign-in.
 */
export default async function PausePage() {
  const who = await currentUser();
  if (who.status !== "suspended" || !isOwnPause(who.user)) redirect(SIGN_IN_PATH);

  return (
    <AuthPage title={t.title} intro={[t.texte]}>
      <ResumeForm onSignOut={signOut} />
    </AuthPage>
  );
}
