import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { common } from "@/content/common";
import { words } from "@/content/locale";

/**
 * Spec (JAM-628): `/nos-partenaires` has the place of the partners'
 * advertisements and the brands' form. The form sends through the contact
 * form's path, to `CONTACT_EMAIL`. Where that address is empty, the page is
 * not found, and the footer and the sitemap do not name it.
 *
 * Nothing renders in these tests (plain Node), so the files are read as text.
 * `src/lib/contact/rules.test.ts` holds the form's rules.
 */
const here = fileURLToPath(new URL("./", import.meta.url));
/** The code of a file, without its comments. */
const code = (path: string) =>
  readFileSync(`${here}${path}`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

const page = code("page.tsx");
const sitemap = code("../../sitemap.ts");
const footer = code("../../../components/shell/public-footer.tsx");
const send = code("../../../lib/contact/send.ts");

describe("the partners' page", () => {
  it("is at /nos-partenaires", () => {
    expect(words(common).pages.partenaires.href).toBe("/nos-partenaires");
  });

  it("is not found where the environment has no contact address", () => {
    expect(page).toMatch(/if \(!contactEnabled\(\)\) notFound\(\);/);
  });

  it("shows the brands' form, sent by the partners' action", () => {
    expect(page).toContain("<ContactForm action={sendPartnership} t={t} brand />");
  });
});

describe("the partners' action", () => {
  it("drops a robot's message, checks the fields, then goes through the contact form's limit and send", () => {
    const action = send.slice(send.indexOf("export async function sendPartnership"));
    expect(action).toContain("if (trap) return { sent: true };");
    expect(action).toContain("partnerErrors(input)");
    expect(action).toContain("return deliver(");
    expect(send).toMatch(/async function deliver[\s\S]*withinLimit\(count\)[\s\S]*sendEmail\(/);
  });
});

describe("the links to the page", () => {
  it("are in the footer and the sitemap only where the environment has a contact address", () => {
    expect(footer).toContain("...(contactEnabled() ? [t.nav.contact, t.pages.partenaires] : [])");
    expect(sitemap).toContain("...(contactEnabled() ? [CONTACT_PATH, pages.partenaires.href] : [])");
  });
});
