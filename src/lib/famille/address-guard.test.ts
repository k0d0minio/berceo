import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { bookingAccessNotesColumn, bookingAddressColumns, communeColumns, nightAddressColumns } from "./profile";

/**
 * Spec (D-15): the family's address never reaches a professional or a
 * visitor. It lives in `family_profiles`, and only `src/lib/famille/` may read
 * that table; the schema declares it. Any other file under `src/` that names
 * the table fails here, so a new reader has to be added to this module, where
 * review sees it. Spec (demande-adresse-de-la-nuit): the night's address on a
 * request is held the same way, by the names of its columns.
 */
const src = fileURLToPath(new URL("../../", import.meta.url));
const allowed = [`lib${sep}famille${sep}`, `db${sep}schema.ts`];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

const NIGHT_ADDRESS = /nightStreet|nightHouseNumber|nightBox|night_street|night_house_number|night_box/;

describe("the family's address", () => {
  it("is read only inside src/lib/famille/", () => {
    const readers = files(src)
      .map((path) => relative(src, path))
      .filter((path) => !allowed.some((prefix) => path.startsWith(prefix)))
      .filter((path) => /familyProfiles|family_profiles/.test(readFileSync(join(src, path), "utf8")));
    expect(readers).toEqual([]);
  });

  it("is not among the columns the commune-only reader selects", () => {
    expect(Object.keys(communeColumns).sort()).toEqual(["ins", "locality", "postcode"]);
    const columns = Object.values(communeColumns).map((column) => column.name);
    expect(columns).not.toContain("street");
    expect(columns).not.toContain("house_number");
    expect(columns).not.toContain("box");
    expect(columns).not.toContain("context");
    expect(columns).not.toContain("access_notes");
  });

  // Spec (candidature-et-reservation, D-15, D-77): the booked professional reads
  // the address, and only through this reader; it never carries the context line.
  it("leaves through the booking reader as the address and its place, nothing more", () => {
    const columns = Object.values(bookingAddressColumns).map((column) => column.name);
    expect(columns.sort()).toEqual(["box", "house_number", "locality", "postcode", "street"]);
  });

  // Spec (JAM-652): the access notes leave with the address only, through the
  // same booking reader; no other module names the column.
  it("carries the access notes only through the booking reader", () => {
    expect(bookingAccessNotesColumn.name).toBe("access_notes");
    const readers = files(src)
      .map((path) => relative(src, path))
      .filter((path) => !allowed.some((prefix) => path.startsWith(prefix)))
      .filter((path) => /access_notes/.test(readFileSync(join(src, path), "utf8")));
    expect(readers).toEqual([]);
  });
});

describe("the night's address on a request", () => {
  it("is named only inside src/lib/famille/", () => {
    const readers = files(src)
      .map((path) => relative(src, path))
      .filter((path) => !allowed.some((prefix) => path.startsWith(prefix)))
      .filter((path) => NIGHT_ADDRESS.test(readFileSync(join(src, path), "utf8")));
    expect(readers).toEqual([]);
  });

  it("leaves through the booking reader as the address and its place, nothing more", () => {
    const columns = Object.values(nightAddressColumns).map((column) => column.name);
    expect(columns.sort()).toEqual(["locality", "night_box", "night_house_number", "night_street", "postcode"]);
  });
});
