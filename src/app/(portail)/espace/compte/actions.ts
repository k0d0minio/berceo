"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";

import { currentUser } from "@/lib/auth/current-user";
import { homeFor, SIGN_IN_PATH, SPACES } from "@/lib/auth/routing";
import { getAuth } from "@/lib/auth/server";
import { isOwnPause } from "@/lib/auth/suspension";
import { deleteOwnAccount, pauseOwnAccount, resumeOwnAccount } from "@/lib/compte/account";
import type { OwnActError } from "@/lib/compte/rules";
import { notifyDeclined } from "@/lib/reservations/notify";
import { siteOrigin } from "@/lib/site-origin";

/*
 * The account's own acts (JAM-651), from the block « Mon compte » of either
 * profile page and from the page of a paused account. The holder is the
 * session's, never an argument: a server action is reachable by anyone who can
 * post to it. A done act signs her out and sends her to the sign-in page,
 * which says what happened; a refused one returns its message key.
 */

export type OwnActState = { error: OwnActError };

/** Her session cookie, cleared. Her sessions are already deleted where Neon Auth keeps them. */
async function endSession(): Promise<void> {
  try {
    await getAuth().signOut();
  } catch (error) {
    console.warn("[compte] session cookie not cleared", { error });
  }
}

async function holder() {
  const who = await currentUser();
  if (who.status !== "ok") return null;
  return who.user;
}

async function tellDeclined(declined: string[]): Promise<void> {
  if (declined.length === 0) return;
  const origin = await siteOrigin();
  after(() => notifyDeclined(declined, origin));
}

function refresh(): void {
  revalidatePath(SPACES.admin, "layout");
}

/** « Suspendre mon compte ». */
export async function pauseOwnAction(): Promise<OwnActState> {
  const user = await holder();
  if (!user) return { error: "generique" };
  const result = await pauseOwnAccount(user, new Date());
  if (!result.ok) return { error: result.error };
  await tellDeclined(result.declined);
  refresh();
  await endSession();
  redirect(`${SIGN_IN_PATH}?erreur=pause`);
}

/** « Supprimer mon compte », confirmed by her last name typed in the dialog. */
export async function deleteOwnAction(lastName: string): Promise<OwnActState> {
  const user = await holder();
  if (!user || typeof lastName !== "string") return { error: "generique" };
  const result = await deleteOwnAccount(user, lastName.slice(0, 200), new Date());
  if (!result.ok) return { error: result.error };
  await tellDeclined(result.declined);
  refresh();
  await endSession();
  redirect(`${SIGN_IN_PATH}?erreur=supprime`);
}

export type ResumeState = { failed?: boolean };

/** « Réactiver mon compte », only while her own pause stands. */
export async function resumeOwnAction(_previous: ResumeState, _form: FormData): Promise<ResumeState> {
  const who = await currentUser();
  if (who.status !== "suspended" || !isOwnPause(who.user)) redirect(SIGN_IN_PATH);
  if (!(await resumeOwnAccount(who.user, new Date()))) return { failed: true };
  refresh();
  redirect(homeFor(who.user.role));
}
