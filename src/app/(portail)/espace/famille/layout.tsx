import { SpaceShell } from "@/components/shell/space-shell";
import { requireAccess } from "@/lib/auth/guard";
import { SPACES } from "@/lib/auth/routing";

/*
 * The family space's frame: header, menu and footer stay on screen while a
 * page loads, so each `loading.tsx` below shows its indicator in the content
 * only. Each page keeps its own `requireAccess` and draws its own heading
 * with `SpaceHeading`.
 */
export default async function FamilyLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAccess(SPACES.parent);

  return (
    <SpaceShell user={user} bare>
      {children}
    </SpaceShell>
  );
}
