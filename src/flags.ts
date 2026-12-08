import { vercelAdapter } from "@flags-sdk/vercel";
import { flag } from "flags/next";

import { currentUser } from "@/lib/auth/current-user";

type Entities = { user?: { id: string; email: string } };

/**
 * Whether families may sign up, sign in and open their space (JAM-709), from
 * Vercel Flags on the project berceo. Read only where families enter: the two
 * sign-up pages, `signUp`, `signIn` and `requireAccess`. The signed-in user is
 * the entity a rule can target, so one family can be let in on her own.
 */
export const familiesOpen = flag<boolean, Entities>({
  key: "families-open",
  adapter: vercelAdapter(),
  defaultValue: false,
  async identify() {
    const who = await currentUser();
    return who.status === "ok" ? { user: { id: who.user.id, email: who.user.email } } : {};
  },
});
