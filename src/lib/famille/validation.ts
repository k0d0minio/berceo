import { normalizePhone } from "@/lib/auth/validation";
import { parseLocalityValue, type Locality } from "@/lib/communes";

import { ACCESS_NOTES_MAX, BOX_MAX, CONTEXT_MAX, NUMBER_MAX, STREET_MAX } from "./limits";

/**
 * The profile form's rules, as pure functions so the tests hold them to the
 * spec: prénom, nom and téléphone as at sign-up; a commune that is an entry of
 * the official list; an optional address where the rue and the numéro come
 * together and the boîte only with them; optional access notes after the
 * address of at most 300 characters (JAM-652); an optional context line of at
 * most 300 characters. The e-mail is not part of the form: it cannot be changed.
 *
 * Errors are catalogue keys, never sentences: `requis` and `telephone` from
 * `comptes.erreurs`, the rest from `famille.profil.erreurs`.
 */

export type ProfileField =
  | "prenom"
  | "nom"
  | "telephone"
  | "commune"
  | "rue"
  | "numero"
  | "boite"
  | "acces"
  | "contexte";

export type ProfileError =
  | "requis"
  | "telephone"
  | "commune"
  | "adresseIncomplete"
  | "boiteSeule"
  | "accesLong"
  | "contexteLong"
  | "long";

export type ProfileErrors = Partial<Record<ProfileField, ProfileError>>;

/** What the form posts, as typed. */
export type ProfileInput = Record<ProfileField, string>;

export type ProfileValues = {
  firstName: string;
  lastName: string;
  phone: string;
  locality: Locality;
  street: string | null;
  houseNumber: string | null;
  box: string | null;
  accessNotes: string | null;
  context: string | null;
};

export type ValidatedProfile =
  | { ok: true; values: ProfileValues }
  | { ok: false; errors: ProfileErrors };

/** The form's fields only; anything else posted (an e-mail, a user id) is never read. */
export function readProfileForm(form: FormData): ProfileInput {
  const read = (name: ProfileField) => {
    const value = form.get(name);
    return typeof value === "string" ? value : "";
  };
  return {
    prenom: read("prenom"),
    nom: read("nom"),
    telephone: read("telephone"),
    commune: read("commune"),
    rue: read("rue"),
    numero: read("numero"),
    boite: read("boite"),
    acces: read("acces"),
    contexte: read("contexte"),
  };
}

/** Characters as Postgres's `char_length` counts them (code points, not UTF-16 units). */
export function characterCount(value: string): number {
  return Array.from(value).length;
}

const orNull = (value: string) => (value === "" ? null : value);

export type AddressField = "commune" | "rue" | "numero" | "boite";
export type AddressError = "requis" | "commune" | "adresseIncomplete" | "boiteSeule" | "long";
export type AddressErrors = Partial<Record<AddressField, AddressError>>;

/** A street and its number, with the boîte when there is one. */
export type Address = { street: string; houseNumber: string; box: string | null };

/** A commune that is an entry of the official list, posted as « 1050|Ixelles ». */
export function checkCommune(value: string): { locality: Locality | null; error?: AddressError } {
  const locality = parseLocalityValue(value.trim());
  if (value.trim() === "") return { locality, error: "requis" };
  if (locality === null) return { locality, error: "commune" };
  return { locality };
}

/**
 * The rue, the numéro and the boîte, by the profile's rules: the rue and the
 * numéro together, the boîte only with them, each within its length. With
 * `required` (a request's night, demande-adresse-de-la-nuit) an empty address
 * is refused too. The address is null when it is empty or refused.
 */
export function checkAddress(
  input: { rue: string; numero: string; boite: string },
  required: boolean,
): { address: Address | null; errors: AddressErrors } {
  const errors: AddressErrors = {};
  const street = input.rue.trim();
  const houseNumber = input.numero.trim();
  const box = input.boite.trim();
  if (street.length > STREET_MAX) errors.rue = "long";
  if (houseNumber.length > NUMBER_MAX) errors.numero = "long";
  if (box.length > BOX_MAX) errors.boite = "long";
  if (required && street === "" && houseNumber === "") {
    errors.rue = "requis";
    errors.numero = "requis";
  }
  if (street !== "" && houseNumber === "") errors.numero ??= "adresseIncomplete";
  if (houseNumber !== "" && street === "") errors.rue ??= "adresseIncomplete";
  if (box !== "" && street === "" && houseNumber === "") errors.boite ??= "boiteSeule";
  const refused = Object.keys(errors).length > 0;
  return { address: refused || street === "" ? null : { street, houseNumber, box: orNull(box) }, errors };
}

export function validateProfile(input: ProfileInput): ValidatedProfile {
  const errors: ProfileErrors = {};

  const firstName = input.prenom.trim();
  const lastName = input.nom.trim();
  if (firstName === "") errors.prenom = "requis";
  if (lastName === "") errors.nom = "requis";

  const phone = normalizePhone(input.telephone);
  if (input.telephone.trim() === "") errors.telephone = "requis";
  else if (phone === null) errors.telephone = "telephone";

  const commune = checkCommune(input.commune);
  if (commune.error) errors.commune = commune.error;
  const locality = commune.locality;
  const { address, errors: addressErrors } = checkAddress(input, false);
  Object.assign(errors, addressErrors);

  const accessNotes = input.acces.trim();
  if (characterCount(accessNotes) > ACCESS_NOTES_MAX) errors.acces = "accesLong";

  const context = input.contexte.trim();
  if (characterCount(context) > CONTEXT_MAX) errors.contexte = "contexteLong";

  if (Object.keys(errors).length > 0 || phone === null || locality === null) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    values: {
      firstName,
      lastName,
      phone,
      locality,
      street: address?.street ?? null,
      houseNumber: address?.houseNumber ?? null,
      box: address?.box ?? null,
      accessNotes: orNull(accessNotes),
      context: orNull(context),
    },
  };
}
