/**
 * The account's own acts (JAM-651): a family or a professional signs out,
 * pauses or deletes her account from her profile page. The pure rules; the
 * writes are in ./account.ts, which calls the founders' acts with the holder
 * as the author.
 */

/** Why an own act did not happen: the key of its message in `src/content/comptes.ts`. */
export type OwnActError = "gardesAVenir" | "abonnement" | "nomDifferent" | "generique";

export type OwnActResult = { ok: true; declined: string[] } | { ok: false; error: OwnActError };

/** Only a family or a professional acts on her own account here; a founder's account never. */
export function mayActOnOwnAccount(role: "parent" | "professionnel" | "admin"): boolean {
  return role === "parent" || role === "professionnel";
}

/** The founders' refusals, said in the words of the holder's own act. */
export function ownActError(error: string): OwnActError {
  if (error === "gardesAVenir" || error === "nomDifferent") return error;
  return "generique";
}
