import { requireAccess } from "@/lib/auth/guard";
import { buildExport, exportFileName } from "@/lib/compte/export";
import { loadExportRows } from "@/lib/compte/export-rows";

/*
 * « Télécharger mes données »: the signed-in holder's own file, as JSON. The
 * holder is the session's, never a parameter. `requireAccess` sends a signed-out
 * visitor to sign-in, a suspended account to its page and an admin to /admin
 * (the rule for /espace/compte in routing.ts).
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await requireAccess("/espace/compte/export");
  const now = new Date();
  const file = buildExport(await loadExportRows(user), now);
  return new Response(JSON.stringify(file, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${exportFileName(now)}"`,
      "Cache-Control": "no-store",
    },
  });
}
