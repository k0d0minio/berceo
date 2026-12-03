/**
 * The family's access notes after her address: parking, entrance, bell
 * (JAM-652). They describe the profile's address only. A night at another
 * address shows no notes (Q1, Jamie, 2026-12-03).
 */

type Place = {
  street: string | null;
  houseNumber: string | null;
  box: string | null;
  postcode: string;
};

const same = (a: string | null, b: string | null) =>
  (a ?? "").trim().toLocaleLowerCase("fr-BE") === (b ?? "").trim().toLocaleLowerCase("fr-BE");

/** True when two addresses are the same place: street, number, box and postcode, case and spaces aside. */
export function isSameAddress(a: Place, b: Place): boolean {
  return (
    same(a.street, b.street) &&
    same(a.houseNumber, b.houseNumber) &&
    same(a.box, b.box) &&
    same(a.postcode, b.postcode)
  );
}

/**
 * The notes the booked professional reads with `shown`, the address of her
 * garde: the profile's notes when `shown` is the profile's address, else null.
 */
export function accessNotesFor(
  shown: Place,
  profile: (Place & { accessNotes: string | null }) | null,
): string | null {
  if (!profile?.accessNotes) return null;
  return isSameAddress(shown, profile) ? profile.accessNotes : null;
}
