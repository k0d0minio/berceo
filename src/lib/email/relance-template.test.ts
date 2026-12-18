import { describe, expect, it } from "vitest";

import { signupReminderEmail } from "./templates";

/** Spec (JAM-941): the reminder says her first name and her step, and its button leads to her space. */
const SITE = "https://uat.berceo.be";
const email = signupReminderEmail({
  siteUrl: SITE,
  prenom: "Julie",
  etape: "Déposez vos justificatifs",
  url: `${SITE}/espace/professionnelle`,
});

describe("signupReminderEmail", () => {
  it("names her and the step where she stopped", () => {
    expect(email.subject).toBe("Votre inscription Berceo vous attend");
    expect(email.text).toContain("Bonjour Julie,");
    expect(email.text).toContain("« Déposez vos justificatifs »");
  });

  it("has a button to /espace/professionnelle", () => {
    expect(email.html).toContain(`href="${SITE}/espace/professionnelle"`);
    expect(email.html).toContain("Reprendre mon inscription");
  });
});
