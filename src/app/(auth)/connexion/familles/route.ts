import { NextResponse, type NextRequest } from "next/server";

import { currentUser } from "@/lib/auth/current-user";
import { SIGN_IN_PATH } from "@/lib/auth/routing";
import { getAuth } from "@/lib/auth/server";

/*
 * Where a family's open session lands while families are closed (JAM-709,
 * `families-open` off): the guard sends it here from her space, the session
 * ends, and the sign-in page says why. The pattern of /connexion/suspendu
 * (D-134): a page cannot clear the cookie; a route can. Only a family's
 * session is ended here: anyone else reaching the address goes to sign-in
 * untouched. The flag is not read here; the guard read it.
 */

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const who = await currentUser();
  if (who.status !== "ok" || who.user.role !== "parent") {
    return NextResponse.redirect(new URL(SIGN_IN_PATH, request.url));
  }
  try {
    await getAuth().signOut();
  } catch (error) {
    console.error("[comptes] family session not ended", { error });
  }
  return NextResponse.redirect(new URL(`${SIGN_IN_PATH}?erreur=familles`, request.url));
}
