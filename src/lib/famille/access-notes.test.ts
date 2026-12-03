import { describe, expect, it } from "vitest";

import { accessNotesFor, isSameAddress } from "./access-notes";

const home = { street: "Rue du Bailli", houseNumber: "12", box: null, postcode: "1050" };
const notes = "Place de garage devant la maison.";

// Spec (JAM-652, Q1): the booked professional reads the profile's access notes
// only when the night's address is the profile's address.
describe("the family's access notes", () => {
  it("show with the profile's own address", () => {
    expect(accessNotesFor(home, { ...home, accessNotes: notes })).toBe(notes);
  });

  it("show when the night's address is the profile's, case and spaces aside", () => {
    const night = { street: " rue du bailli ", houseNumber: "12", box: "", postcode: "1050" };
    expect(isSameAddress(night, home)).toBe(true);
    expect(accessNotesFor(night, { ...home, accessNotes: notes })).toBe(notes);
  });

  it("do not show when the night is at another address", () => {
    expect(accessNotesFor({ ...home, houseNumber: "14" }, { ...home, accessNotes: notes })).toBeNull();
    expect(accessNotesFor({ ...home, box: "3" }, { ...home, accessNotes: notes })).toBeNull();
    expect(accessNotesFor({ ...home, postcode: "1000" }, { ...home, accessNotes: notes })).toBeNull();
  });

  it("are null when the family wrote none or has no profile", () => {
    expect(accessNotesFor(home, { ...home, accessNotes: null })).toBeNull();
    expect(accessNotesFor(home, null)).toBeNull();
  });
});
