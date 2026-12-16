/*
 * The address typed at sign-up, kept for /verification-email so the page can
 * show it and resend the link without the address in the URL. Set at every
 * exit of the sign-up to that page, so a known address reads like a new one (D-34).
 */
export const VERIFICATION_COOKIE = "berceo_verification";

export const VERIFICATION_PATH = "/verification-email";

/** 30 minutes: long enough to find the e-mail, short enough not to keep an address. */
export const VERIFICATION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: true,
  path: VERIFICATION_PATH,
  maxAge: 60 * 30,
} as const;
