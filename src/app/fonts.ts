import { Nunito } from "next/font/google";
import localFont from "next/font/local";

/*
 * Every typeface the site loads is bound here, and only here.
 *
 * `titre` is the DA's display slot: Comodo, in capitals only (globals.css),
 * for H1, H2, the navigation and short taglines (JAM-640). Jamie bought
 * Comodo from Craft Supply Co. on 2026-12-02. The kit has one weight and
 * only the letters A-Z and a-z. `comodo-regular-neutre.ttf` is that file
 * with one change: each accented Latin letter (É, À, Ç and the others) maps
 * to the glyph of its base letter, so a title reads « SECURITE » in Comodo
 * while the page keeps « SÉCURITÉ » (Jamie, 2026-12-02). The weight range
 * stops a faux bold. No metric fallback: the few signs that Comodo does not
 * have (digits, the apostrophe, the hyphen, « ») come from Nunito, through
 * the display stack in globals.css.
 */
export const titre = localFont({
  src: "../fonts/comodo-regular-neutre.ttf",
  variable: "--font-titre",
  weight: "400 700",
  display: "swap",
  adjustFontFallback: false,
});

/* Nunito carries every functional text: body, buttons, fields, cards. */
export const texte = Nunito({
  variable: "--font-texte",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});
