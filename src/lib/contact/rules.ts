/*
 * The contact form's rules (JAM-327): three required fields, a message of
 * 2,000 characters at most, and a hidden trap field that only a robot fills.
 * The partners' form of « Nos partenaires » (JAM-628) has the same rules and
 * one more required field: the brand. Pure: the server actions in `send.ts`
 * call them, and so does the test.
 */

export const MESSAGE_MAX = 2000;

/** The trap field's name: hidden from people, so a value in it marks a robot. */
export const TRAP_FIELD = "site_web";

/** The brand's name, at most this long: it goes into the subject of the e-mail. */
export const BRAND_MAX = 120;

export type ContactInput = { nom: string; email: string; message: string };
export type PartnerInput = ContactInput & { marque: string };
export type ContactField = keyof PartnerInput;
export type ContactError = "nom" | "marque" | "email" | "message" | "messageLong";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function readContact(form: FormData): ContactInput & { trap: string } {
  const text = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value.trim() : "";
  };
  return { nom: text("nom"), email: text("email"), message: text("message"), trap: text(TRAP_FIELD) };
}

export function readPartner(form: FormData): PartnerInput & { trap: string } {
  const value = form.get("marque");
  return { ...readContact(form), marque: typeof value === "string" ? value.trim() : "" };
}

/** The fields that block the form, each with its reason. Empty when the message can go. */
export function contactErrors(input: ContactInput): Partial<Record<ContactField, ContactError>> {
  const errors: Partial<Record<ContactField, ContactError>> = {};
  if (!input.nom) errors.nom = "nom";
  // One line only: a line break in a header field is how a form is made to send to others.
  if (!EMAIL.test(input.email) || /[\r\n]/.test(input.email) || input.email.length > 254) errors.email = "email";
  if (!input.message) errors.message = "message";
  else if ([...input.message].length > MESSAGE_MAX) errors.message = "messageLong";
  return errors;
}

/** The fields that block the partners' form: the contact form's, and the brand. */
export function partnerErrors(input: PartnerInput): Partial<Record<ContactField, ContactError>> {
  const errors = contactErrors(input);
  if (!input.marque || [...input.marque].length > BRAND_MAX) errors.marque = "marque";
  return errors;
}
