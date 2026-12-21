import Link from "next/link";

import { PublicFooter } from "@/components/shell/public-footer";
import { PublicHeader } from "@/components/shell/public-header";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/vitrine/page-header";
import { VitrineSection } from "@/components/vitrine/section";
import { common } from "@/content/common";
import { words } from "@/content/locale";

const c = words(common);
const t = c.introuvable;

export const metadata = { title: t.title };

/* Any unknown address: the public frame, a short text and the way back home. /admin's 404 uses it too and names nothing. */
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <PublicHeader />
      <main className="flex-1">
        <PageHeader title={t.title} intro={t.texte} />
        <VitrineSection>
          <Button asChild className="self-start">
            <Link href={c.nav.accueil.href}>{t.accueil}</Link>
          </Button>
        </VitrineSection>
      </main>
      <PublicFooter />
    </div>
  );
}
