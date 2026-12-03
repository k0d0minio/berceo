import type { UserRole } from "@/db/schema";

/**
 * The accounts of the local demo (JAM-462).
 *
 * - The three sign-in accounts are the checktest accounts
 *   `test+berceo-<role>@jamienisbet.com` (`.icm/setup/checktest-accounts.md`).
 *   They have a Neon Auth identity on the branch `local`, so a checktest run
 *   signs in with the password from BAXTER's data and the code from the test+
 *   mailbox, as on UAT.
 * - Every other demo person is invented. Her address is
 *   `test+berceo-demo-<key>@jamienisbet.com`, and she has no identity: she
 *   cannot sign in. An e-mail that the local server sends to her reaches the
 *   test+ mailbox and no real person.
 */

/** The one form of a demo address. */
export const DEMO_ADDRESS = /^test\+berceo-[a-z0-9-]+@jamienisbet\.com$/;

/** Whether an address is a demo address. */
export function isDemoAddress(email: string): boolean {
  return DEMO_ADDRESS.test(email);
}

/** The address of a sign-in account: the checktest account of the role. */
export function signInAddress(role: UserRole): string {
  return `test+berceo-${role}@jamienisbet.com`;
}

/** The address of an invented person who cannot sign in. */
export function inventedAddress(key: string): string {
  return `test+berceo-demo-${key}@jamienisbet.com`;
}

/** The `auth_user_id` of an invented person: no Neon Auth identity has it. */
export function inventedAuthId(key: string): string {
  return `demo-${key}`;
}

/** The SQL `LIKE` pattern of the Neon Auth identities that the seed keeps. */
export const KEPT_IDENTITY_PATTERN = "test+berceo-%@jamienisbet.com";
