import { NextResponse, type NextRequest } from "next/server";

import { SIGN_IN_PATH, signInWithReturn } from "@/lib/auth/routing";
import { getAuth } from "@/lib/auth/server";

/*
 * Next 16's proxy (formerly middleware) on the two spaces: Neon Auth's
 * middleware refreshes the session and sends a signed-out visitor to
 * /connexion; this wrapper adds the way back (`?retour=`), which the SDK
 * drops. Roles are checked in the pages (src/lib/auth/guard.ts), where the
 * `users` row is read. /admin is not matched: it answers 404 to anyone who is
 * not an admin, signed in or not, and never redirects.
 *
 * The sign-in pages are matched too, only to refresh the session: their
 * `currentUser()` would otherwise write the refreshed cookie while rendering,
 * which Next forbids. A signed-out visitor stays on them, since the SDK's
 * redirect to the sign-in page would loop.
 */

const SIGN_IN_PAGES = [SIGN_IN_PATH, `${SIGN_IN_PATH}/code`, `${SIGN_IN_PATH}/pause`];

let protect: ((request: NextRequest) => Promise<Response>) | null = null;

export default async function proxy(request: NextRequest) {
  protect ??= getAuth().middleware({ loginUrl: SIGN_IN_PATH });
  const response = await protect(request);

  const location = response.headers.get("location");
  const toSignIn = !!location && new URL(location, request.url).pathname === SIGN_IN_PATH;
  if (toSignIn && SIGN_IN_PAGES.includes(request.nextUrl.pathname)) {
    return NextResponse.next();
  }
  if (toSignIn && location) {
    const back = new URL(signInWithReturn(request.nextUrl.pathname + request.nextUrl.search), request.url);
    response.headers.set("location", back.toString());
  }
  return response;
}

export const config = {
  // Literal strings: Next reads this object statically, so no spread or constant.
  matcher: ["/espace/:path*", "/connexion", "/connexion/code", "/connexion/pause"],
};
