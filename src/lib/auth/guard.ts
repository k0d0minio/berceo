import "server-only";

import { notFound, redirect } from "next/navigation";

import type { User } from "@/db";
import { familiesOpen } from "@/flags";
import { feeOwedNow } from "@/lib/frais-inscription/fees";
import { FEE_PATH } from "@/lib/frais-inscription/paths";
import { isFeeGated } from "@/lib/frais-inscription/rules";
import { declarationsGrace, mustRenewDeclarations } from "@/lib/professionnelle/declarations";
import { NEW_DECLARATIONS_PATH } from "@/lib/professionnelle/paths";

import { currentUser } from "./current-user";
import { accessFor, FAMILIES_CLOSED_PATH, landingFor, pathnameOf, signInWithReturn, withReturn } from "./routing";
import { CODE_PATH } from "./second-factor";
import { isOwnPause, PAUSE_PATH, SUSPENDED_PATH } from "./suspension";

/**
 * The server-side gate every space page calls with its own path. The proxy
 * only refreshes the session and bounces signed-out visitors; the role is
 * checked here, where the `users` row is read.
 *
 * `path` may carry the page's query (`withQuery`): the role is read on the
 * pathname alone, and the way back through sign-in keeps both (D-150).
 *
 * A professional whose submitted file carries declarations of an older
 * version accepts the new ones before any other page of her space opens, at
 * sign-in and on every later visit (onboarding-retour-1).
 *
 * Her garde of the next 24 hours, and that booking's conversation, stay open
 * while she owes them (`declarationsGrace`): the address of tonight's garde is
 * never hidden behind the renewal. Every other page still redirects.
 *
 * A professional or a founder whose device owes the code (comptes-2fa) goes
 * to the code page first, with the way back, before the declarations. Her
 * own role decides what she may see: a professional on /admin still gets
 * the 404, and a founder sent from /admin learns nothing new.
 */
export async function requireAccess(path: string): Promise<User> {
  const who = await currentUser();
  const pathname = pathnameOf(path);

  if (who.status === "needs-code") {
    if (accessFor(who.user.role, pathname).kind === "not-found") notFound();
    redirect(withReturn(CODE_PATH, path));
  }

  if (who.status !== "ok") {
    // /admin never confirms it exists, not even to a signed-out visitor.
    if (accessFor(null, pathname).kind === "not-found") notFound();
    if (who.status === "no-row") redirect("/connexion?erreur=compte");
    // A suspended account's session ends here, and the sign-in page says why (D-134).
    // Her own pause goes to the page that offers to lift it (JAM-651).
    if (who.status === "suspended") redirect(isOwnPause(who.user) ? PAUSE_PATH : SUSPENDED_PATH);
    redirect(signInWithReturn(path));
  }

  const access = accessFor(who.user.role, pathname);
  if (access.kind === "not-found") notFound();
  if (access.kind === "redirect") redirect(access.to);
  // While families are closed (`families-open` off, JAM-709), a family's session ends and the sign-in page says why.
  if (who.user.role === "parent" && !(await familiesOpen())) redirect(FAMILIES_CLOSED_PATH);
  if (
    who.user.role === "professionnel" &&
    pathname !== NEW_DECLARATIONS_PATH &&
    (await mustRenewDeclarations(who.user.id)) &&
    !(await declarationsGrace(who.user.id, pathname))
  ) {
    redirect(withReturn(NEW_DECLARATIONS_PATH, path));
  }
  if (who.user.role === "professionnel" && isFeeGated(pathname) && (await feeOwedNow(who.user.id))) {
    redirect(FEE_PATH);
  }
  return who.user;
}

/** The account pages are for signed-out visitors: a signed-in user goes to their space, or to the code she owes. */
export async function redirectIfSignedIn(retour?: string | null): Promise<void> {
  const who = await currentUser();
  if (who.status === "ok") redirect(landingFor(who.user.role, retour));
  if (who.status === "needs-code") redirect(withReturn(CODE_PATH, retour));
}
