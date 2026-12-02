import { Fredoka, Nunito } from "next/font/google";
import localFont from "next/font/local";

/*
 * Every typeface the site loads is bound here, and only here.
 *
 * `titre` is the DA's display slot: Comodo, in capitals only (globals.css),
 * for H1, H2, the navigation and short taglines (JAM-640). The file is the
 * "Comodo Regular Free" file by Craft Supply Co. (Jamie bought Comodo,
 * 2026-12-02). It has one weight and only the letters A-Z and a-z: no
 * accents, digits or punctuation. The weight range stops a faux bold. No
 * metric fallback: a glyph that Comodo does not have comes from `titreRepli`.
 */
export const titre = localFont({
  src: "../fonts/comodo-free-regular.ttf",
  variable: "--font-titre",
  weight: "400 700",
  display: "swap",
  adjustFontFallback: false,
});

/*
 * Fredoka sets each glyph that the free Comodo cut does not have (É, À, Ç,
 * digits, the apostrophe): a rounded sans as Comodo is, SIL OFL. globals.css
 * puts it after --font-titre in the display stack. Remove it when the full
 * Comodo with its licence is in the repo (JAM-308).
 */
export const titreRepli = Fredoka({
  variable: "--font-titre-repli",
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
});

/* Nunito carries every functional text: body, buttons, fields, cards. */
export const texte = Nunito({
  variable: "--font-texte",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});
