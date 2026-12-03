import type { Metadata } from "next";

import { AuthPage } from "@/components/auth/auth-page";
import { Button } from "@/components/ui/button";
import { abonnements } from "@/content/abonnements";
import { words } from "@/content/locale";
import { isEndEmailsToken } from "@/lib/abonnements/end-emails";

import { stopEndEmailsAction } from "./actions";

const t = words(abonnements).arretMails;

export const metadata: Metadata = {
  title: t.title,
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/*
 * The page of the link at the foot of each end e-mail (JAM-631). Opening it
 * changes nothing, so a mail scanner that follows the link stops nothing: the
 * family clicks the button.
 */
export default async function StopEndEmailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ fait?: string }>;
}) {
  const [{ token }, { fait }] = await Promise.all([params, searchParams]);
  if (!(await isEndEmailsToken(token))) {
    return (
      <AuthPage title={t.title}>
        <p>{t.inconnu}</p>
      </AuthPage>
    );
  }
  if (fait === "1") {
    return (
      <AuthPage title={t.title}>
        <p>{t.fait}</p>
      </AuthPage>
    );
  }

  return (
    <AuthPage title={t.title}>
      <p className="mb-6">{t.texte}</p>
      <form action={stopEndEmailsAction.bind(null, token)}>
        <Button type="submit" variant="blanc">
          {t.confirmer}
        </Button>
      </form>
    </AuthPage>
  );
}
