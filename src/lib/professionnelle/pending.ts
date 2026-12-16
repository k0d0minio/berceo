import "server-only";

import { eq } from "drizzle-orm";

import { db, professionalProfiles } from "@/db";
import { isHeldStudent } from "@/lib/admin/rules";
import { studentsAdmitted } from "@/lib/settings";

export type PendingFile = {
  status: "brouillon" | "en_attente" | "complement_demande" | "refuse";
  held: boolean;
  reviewReason: string | null;
};

/**
 * Where her file stands while it is not validated, or null once validated.
 * No profile counts as not validated and is never created here.
 */
export async function pendingFile(userId: string): Promise<PendingFile | null> {
  const [profile] = await db
    .select()
    .from(professionalProfiles)
    .where(eq(professionalProfiles.userId, userId))
    .limit(1);
  if (profile?.status === "valide") return null;
  if (!profile) return { status: "en_attente", held: false, reviewReason: null };
  return {
    status: profile.status,
    held: isHeldStudent(profile, await studentsAdmitted()),
    reviewReason: profile.reviewReason ?? null,
  };
}
