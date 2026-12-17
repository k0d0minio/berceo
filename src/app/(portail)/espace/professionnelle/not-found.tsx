import Link from "next/link";

import { SpaceShell } from "@/components/shell/space-shell";
import { Button } from "@/components/ui/button";
import { common } from "@/content/common";
import { words } from "@/content/locale";
import { requireAccess } from "@/lib/auth/guard";
import { SPACES } from "@/lib/auth/routing";

const t = words(common).introuvable;

/* An unknown address in the space: a page in French, in the space's frame, with the way back to its home. */
export default async function NotFound() {
  const user = await requireAccess(SPACES.professionnel);

  return (
    <SpaceShell user={user} title={t.title}>
      <div className="flex flex-col items-start gap-6 text-taupe">
        <p>{t.texte}</p>
        <Button asChild>
          <Link href={SPACES.professionnel}>{t.monEspace}</Link>
        </Button>
      </div>
    </SpaceShell>
  );
}
