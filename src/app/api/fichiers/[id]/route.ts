import { eq } from "drizzle-orm";

import { db, professionalDocuments, professionalProfiles } from "@/db";
import { currentUser } from "@/lib/auth/current-user";
import { serveFile } from "@/lib/documents/serve";
import { readObject } from "@/lib/documents/storage";
import { isDemoKey, localDemoFile } from "@/lib/demo/serve";

/*
 * A professional's document or photo, streamed from the private bucket to its
 * owner or an admin, her photo also to a family once she is validated; 404 to
 * anyone else. The rule and its tests are in
 * src/lib/documents/serve.ts; this file wires the session, the database and
 * the bucket. A `demo/` key of the local demo database (JAM-462) is made in
 * `src/lib/demo/` on a local server, never read from a bucket.
 */

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return serveFile(id, {
    viewer: async () => {
      const who = await currentUser();
      return who.status === "ok" ? { id: who.user.id, role: who.user.role } : null;
    },
    findFile: async (fileId) => {
      const [row] = await db
        .select({
          ownerUserId: professionalProfiles.userId,
          kind: professionalDocuments.kind,
          profileStatus: professionalProfiles.status,
          storageKey: professionalDocuments.storageKey,
          contentType: professionalDocuments.contentType,
          fileName: professionalDocuments.fileName,
        })
        .from(professionalDocuments)
        .innerJoin(professionalProfiles, eq(professionalDocuments.profileId, professionalProfiles.id))
        .where(eq(professionalDocuments.id, fileId))
        .limit(1);
      return row ?? null;
    },
    read: (key) => (isDemoKey(key) ? localDemoFile(key) : readObject(key)),
  });
}
