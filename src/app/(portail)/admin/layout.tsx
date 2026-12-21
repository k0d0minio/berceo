import { AdminNav } from "@/components/admin/admin-shell";
import { SpaceShell } from "@/components/shell/space-shell";
import { requireAccess } from "@/lib/auth/guard";
import { SPACES } from "@/lib/auth/routing";

/*
 * The back-office's frame: header and navigation stay on screen while a page
 * loads, so each `loading.tsx` below shows its indicator in the content only.
 * Each page keeps its own `requireAccess` and draws its own title with
 * `SpaceHeading` under the navigation. Anyone but an admin gets a 404 (D-33).
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAccess(SPACES.admin);

  return (
    <SpaceShell user={user} bare>
      <AdminNav />
      {children}
    </SpaceShell>
  );
}
