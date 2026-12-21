import Link from "next/link";

import { PublicFooter } from "@/components/shell/public-footer";
import { PublicHeader } from "@/components/shell/public-header";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/vitrine/page-header";
import { VitrineSection } from "@/components/vitrine/section";
import { common } from "@/content/common";
import { words } from "@/content/locale";
import { currentUser } from "@/lib/auth/current-user";
import { homeFor } from "@/lib/auth/routing";

const c = words(common);
const t = c.introuvable;

export const metadata = { title: t.title };

/* Any unknown address: the public frame, a short text and the way back home. /admin's 404 uses it too and names nothing. */
export default async function NotFound() {
  // A signed-in family or professional gets « Mon espace » first; /admin is not an admin's 404 to explain.
  const who = await currentUser();
  const home = who.status === "ok" && who.user.role !== "admin" ? homeFor(who.user.role) : null;
  return (
    <div className="flex min-h-dvh flex-col">
      <PublicHeader />
      <main className="flex-1">
        <PageHeader title={t.title} intro={t.texte} />
        <VitrineSection>
          <div className="flex flex-wrap items-start gap-4">
            {home ? (
              <Button asChild>
                <Link href={home}>{t.monEspace}</Link>
              </Button>
            ) : null}
            <Button asChild>
              <Link href={c.nav.accueil.href}>{t.accueil}</Link>
            </Button>
          </div>
        </VitrineSection>
      </main>
      <PublicFooter />
    </div>
  );
}
