import { common } from "@/content/common";
import { words } from "@/content/locale";

import { legalPath } from "./paths";

/**
 * The links at the bottom of a family's or a professional's space (JAM-811):
 * the FAQ, the contact form where the environment has a contact address, then
 * the two legal pages read inside the space (JAM-582). No sign-up page: the
 * reader already has an account.
 */
export function spaceFooterLinks(
  role: "parent" | "professionnel",
  contact: boolean,
): { label: string; href: string }[] {
  const t = words(common);
  return [
    t.pages.faq,
    ...(contact ? [t.nav.contact] : []),
    { label: t.pages.conditionsGenerales.label, href: legalPath(role, "conditionsGenerales") },
    { label: t.pages.confidentialite.label, href: legalPath(role, "confidentialite") },
  ].map(({ label, href }) => ({ label, href }));
}
