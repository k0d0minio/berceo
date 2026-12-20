import { SpaceShell } from "@/components/shell/space-shell";
import { currentUser } from "@/lib/auth/current-user";
import { requireAccess } from "@/lib/auth/guard";
import { SPACES } from "@/lib/auth/routing";

/*
 * The professional space's frame: header, menu and footer stay on screen while
 * a page loads, so each `loading.tsx` below shows its indicator in the content
 * only. Each page keeps its own `requireAccess` and draws its own heading
 * with `SpaceHeading`. The inscription steps, the legal pages and unknown
 * addresses sit outside this group and keep their own page.
 *
 * A professional is read here without the guard's redirects (new declarations,
 * registration fee): the page's own `requireAccess` applies them, and the
 * declarations page itself sits in this frame. Anyone else goes through the
 * guard, which sends her away or answers 404.
 */
export default async function ProfessionalLayout({ children }: { children: React.ReactNode }) {
  const who = await currentUser();
  const user =
    who.status === "ok" && who.user.role === "professionnel"
      ? who.user
      : await requireAccess(SPACES.professionnel);

  return (
    <SpaceShell user={user} bare>
      {children}
    </SpaceShell>
  );
}
