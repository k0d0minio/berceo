"use server";

import { redirect } from "next/navigation";

import { stopEndEmails } from "@/lib/abonnements/end-emails";
import { END_EMAILS_STOP_PATH } from "@/lib/abonnements/paths";

/*
 * « Ne plus recevoir ces mails » (JAM-631, the answer Q3): the click sets the
 * family's choice once. The token is the only key: the page needs no sign-in.
 */
export async function stopEndEmailsAction(token: string): Promise<void> {
  const done = await stopEndEmails(token, new Date());
  redirect(`${END_EMAILS_STOP_PATH}/${encodeURIComponent(token)}${done ? "?fait=1" : ""}`);
}
