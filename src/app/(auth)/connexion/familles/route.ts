import { NextResponse, type NextRequest } from "next/server";

import { SIGN_IN_PATH } from "@/lib/auth/routing";
import { getAuth } from "@/lib/auth/server";

/*
 * Where a family's open session lands while families are closed (JAM-709,
 * `families-open` off): the guard sends it here from her space, the session
 * ends, and the sign-in page says why. The pattern of /connexion/suspendu
 * (D-134): a page cannot clear the cookie; a route can. The flag is not read
 * here; the guard read it.
 */

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  await getAuth().signOut();
  return NextResponse.redirect(new URL(`${SIGN_IN_PATH}?erreur=familles`, request.url));
}
