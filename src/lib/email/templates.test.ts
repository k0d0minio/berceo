import { describe, expect, it } from "vitest";

import { emails } from "@/content/emails";

import {
  absenceReportedEmail,
  accountSuspendedEmail,
  bookingFamilyEmail,
  bookingProfessionalEmail,
  complementRequestedEmail,
  contactEmail,
  escapeHtml,
  gardeCancelledByBerceoFamilyEmail,
  gardeCancelledByBerceoProfessionalEmail,
  gardeCancelledByFamilyEmail,
  gardeCancelledByProfessionalEmail,
  gracePeriodEmail,
  newAnswerEmail,
  newMessageEmail,
  notRetainedEmail,
  planEndedEmail,
  priorityRequestEmail,
  profileRefusedEmail,
  proposalChangedEmail,
  profileValidatedEmail,
  fileReceivedEmail,
  ratingFamilyEmail,
  ratingProfessionalEmail,
  refundFamilyEmail,
  reminderFamilyEmail,
  reminderProfessionalEmail,
  requestDigestEmail,
  resetPasswordEmail,
  signInCodeEmail,
  urgentRequestEmail,
  verificationEmail,
  welcomeFamilyEmail,
  type RenderedEmail,
  type RequestSummary,
  type SeriesSummary,
} from "./templates";

/**
 * Spec: Berceo's layout (logotype, "Bonjour [Prénom],", "L'équipe Berceo"),
 * the guide's welcome e-mail verbatim, and never an exclamation mark, an em
 * dash, an ellipsis or "assurance Berceo" (D-8, D-19).
 */

const SITE = "https://uat.berceo.be";

const IXELLES: RequestSummary = {
  commune: "Ixelles",
  nuit: "30/09/2026 de 20h00 à 7h00",
  enfants: "Un bébé de trois mois",
  date: "30/09/2026",
};
const UCCLE: RequestSummary = {
  commune: "Uccle",
  nuit: "02/10/2026 de 21h00 à 8h00",
  enfants: "Jumeaux de six semaines",
  date: "02/10/2026",
};
const SERIE: SeriesSummary = {
  commune: "Ixelles",
  horaire: "de 20h00 à 7h00",
  dates: ["02/11/2026", "05/11/2026", "09/11/2026"],
  enfants: "Un bébé de trois mois",
};
const LIST = `${SITE}/espace/professionnelle/demandes`;

const all: [string, RenderedEmail][] = [
  ["verification", verificationEmail({ siteUrl: SITE, prenom: "Julie", url: `${SITE}/v?token=a` })],
  ["reset", resetPasswordEmail({ siteUrl: SITE, prenom: "Julie", url: `${SITE}/r?token=a` })],
  ["sign-in code", signInCodeEmail({ siteUrl: SITE, prenom: "Julie", code: "123456" })],
  ["welcome", welcomeFamilyEmail({ siteUrl: SITE, prenom: "Julie", url: `${SITE}/espace/famille` })],
  ["validation", profileValidatedEmail({ siteUrl: SITE, prenom: "Julie", url: `${SITE}/espace/professionnelle` })],
  ["file received", fileReceivedEmail({ siteUrl: SITE, prenom: "Julie", url: `${SITE}/espace/professionnelle` })],
  [
    "complément",
    complementRequestedEmail({ siteUrl: SITE, prenom: "Julie", reason: "Le verso", url: `${SITE}/espace/professionnelle/profil` }),
  ],
  ["refusal", profileRefusedEmail({ siteUrl: SITE, prenom: "Julie", reason: "Le diplôme", url: `${SITE}/espace/professionnelle` })],
  ["suspension", accountSuspendedEmail({ siteUrl: SITE, prenom: "Julie", reason: "Document falsifié" })],
  ["urgent request", urgentRequestEmail({ siteUrl: SITE, prenom: "Julie", url: LIST, request: IXELLES })],
  ["digest", requestDigestEmail({ siteUrl: SITE, prenom: "Julie", url: LIST, requests: [IXELLES, UCCLE] })],
  [
    "new answer",
    newAnswerEmail({
      siteUrl: SITE,
      prenom: "Julie",
      professionnelle: { prenom: "Emma", profession: "sage-femme" },
      date: "30/09/2026",
      url: `${SITE}/espace/famille/professionnelles/p1?demande=r1`,
    }),
  ],
  [
    "proposed start changed",
    proposalChangedEmail({
      siteUrl: SITE,
      prenom: "Julie",
      professionnelle: "Emma",
      nuits: [{ date: "30/09/2026", demande: "20h00", propose: "21h00", fin: "8h00" }],
      serie: false,
      url: `${SITE}/espace/famille/professionnelles/p1?demande=r1`,
    }),
  ],
  [
    "booking (family)",
    bookingFamilyEmail({ siteUrl: SITE, prenom: "Julie", professionnelle: "Emma", date: "30/09/2026", heure: "20h00", url: `${SITE}/b` }),
  ],
  [
    "booking (professional)",
    bookingProfessionalEmail({ siteUrl: SITE, prenom: "Julie", prenomFamille: "Sophie", date: "30/09/2026", url: `${SITE}/g` }),
  ],
  ["not retained", notRetainedEmail({ siteUrl: SITE, prenom: "Julie", url: LIST, request: IXELLES })],
  ["priority request", priorityRequestEmail({ siteUrl: SITE, prenom: "Julie", url: LIST, request: IXELLES })],
  ["priority series", priorityRequestEmail({ siteUrl: SITE, prenom: "Julie", url: LIST, request: SERIE })],
  ["digest with a series", requestDigestEmail({ siteUrl: SITE, prenom: "Julie", url: LIST, requests: [SERIE, UCCLE] })],
  [
    "fee refunded",
    refundFamilyEmail({ siteUrl: SITE, prenom: "Julie", date: "30/09/2026", montant: "4,11 €", url: `${SITE}/d` }),
  ],
  [
    "new message",
    newMessageEmail({ siteUrl: SITE, prenom: "Julie", auteur: "Emma", date: "30/09/2026", url: `${SITE}/espace/famille/messages/c1` }),
  ],
  [
    "garde cancelled by the family",
    gardeCancelledByFamilyEmail({ siteUrl: SITE, prenom: "Julie", prenomFamille: "Sophie", date: "30/09/2026", url: `${SITE}/g` }),
  ],
  [
    "garde cancelled by the professional",
    gardeCancelledByProfessionalEmail({
      siteUrl: SITE,
      prenom: "Julie",
      professionnelle: "Emma",
      date: "30/09/2026",
      url: `${SITE}/b`,
    }),
  ],
  [
    "garde cancelled by Berceo (family)",
    gardeCancelledByBerceoFamilyEmail({
      siteUrl: SITE,
      prenom: "Julie",
      professionnelle: "Emma",
      date: "30/09/2026",
      republish: true,
      url: `${SITE}/b`,
    }),
  ],
  [
    "garde cancelled by Berceo (professional)",
    gardeCancelledByBerceoProfessionalEmail({ siteUrl: SITE, prenom: "Julie", prenomFamille: "Sophie", date: "30/09/2026", url: `${SITE}/g` }),
  ],
  ["absence reported", absenceReportedEmail({ siteUrl: SITE, prenom: "Julie", auteur: "Emma", date: "30/09/2026", url: `${SITE}/b` })],
  [
    "reminder (family)",
    reminderFamilyEmail({ siteUrl: SITE, prenom: "Julie", professionnelle: "Emma", date: "30/09/2026", heure: "20h00", url: `${SITE}/b` }),
  ],
  [
    "reminder (professional)",
    reminderProfessionalEmail({ siteUrl: SITE, prenom: "Julie", prenomFamille: "Sophie", date: "30/09/2026", heure: "20h00", url: `${SITE}/g` }),
  ],
  ["rating (family)", ratingFamilyEmail({ siteUrl: SITE, prenom: "Julie", professionnelle: "Emma", url: `${SITE}/b/avis` })],
  [
    "rating (professional)",
    ratingProfessionalEmail({ siteUrl: SITE, prenom: "Julie", prenomFamille: "Sophie", date: "30/09/2026", url: `${SITE}/g/avis` }),
  ],
  [
    "subscription unpaid",
    gracePeriodEmail({
      siteUrl: SITE,
      prenom: "Julie",
      formule: "Parenthèse",
      date: "17/11/2026",
      invoiceUrl: "https://invoice.stripe.com/i/acct_1/test_1",
      url: `${SITE}/espace/famille/abonnement`,
    }),
  ],
  [
    "subscription ended",
    planEndedEmail({
      siteUrl: SITE,
      prenom: "Julie",
      formule: "Parenthèse",
      url: `${SITE}/espace/famille/abonnement`,
      optOutUrl: `${SITE}/arret-des-mails/t1`,
    }),
  ],
  [
    "one-night plan ended",
    planEndedEmail({
      siteUrl: SITE,
      prenom: "Julie",
      formule: null,
      url: `${SITE}/espace/famille/abonnement`,
      optOutUrl: `${SITE}/arret-des-mails/t1`,
    }),
  ],
];

describe.each(all)("%s e-mail", (_name, email) => {
  it("greets by first name and signs as the team", () => {
    expect(email.text.startsWith("Bonjour Julie,")).toBe(true);
    expect(email.html).toContain("Bonjour Julie,");
    expect(email.text).toContain("L'équipe Berceo");
    expect(email.html).toContain("L&#39;équipe Berceo");
    expect(email.text).not.toContain("Cordialement");
  });

  it("carries the logotype from this site", () => {
    expect(email.html).toContain(`src="${SITE}/emails/logotype-sauge.png"`);
  });

  it("follows the guide's writing rules", () => {
    for (const part of [email.subject, email.text]) {
      expect(part).not.toMatch(/!|—|…|\.\.\./);
      expect(part.toLowerCase()).not.toContain("assurance");
    }
  });
});

describe("the length of every e-mail (guide: 2 to 4 sentences)", () => {
  // One line per request or per night, or the founders' own words: not counted.
  const lists = ["digest", "digest with a series"];
  const sentences = (text: string) =>
    text
      .split("\n")
      .slice(1, text.split("\n").lastIndexOf("L'équipe Berceo"))
      .filter((line) => !/ : https?:\/\//.test(line))
      .join(" ")
      .split(/[.!?](?:\s|$)/)
      .filter((part) => part.trim() !== "");

  it.each(all.filter(([name]) => !lists.includes(name)))("%s has 4 sentences at most", (_name, email) => {
    expect(sentences(email.text).length).toBeLessThanOrEqual(4);
  });
});

describe("welcome e-mail", () => {
  it("uses the guide's subject, body and call to action", () => {
    const email = welcomeFamilyEmail({ siteUrl: SITE, prenom: "Julie", url: `${SITE}/espace/famille` });
    expect(email.subject).toBe("Bienvenue sur Berceo, Julie 🤍");
    expect(email.text).toContain(
      "Votre compte est créé. Vous pouvez désormais accéder aux profils de nos professionnelles et publier votre première demande de garde. Prenez le temps de vous reposer, c'est pour ça qu'on est là.",
    );
    expect(email.text).toContain(`Publier ma première demande : ${SITE}/espace/famille`);
  });
});

describe("the sign-in code (comptes-2fa)", () => {
  const email = signInCodeEmail({ siteUrl: SITE, prenom: "Julie", code: "042917" });

  it("carries the six digits in two groups, in the text and the HTML, and no button", () => {
    expect(email.subject).toBe("Votre code de connexion Berceo");
    expect(email.text).toContain("042 917");
    expect(email.html).toContain("042 917");
    expect(email.html).not.toContain("<a href");
  });

  it("says how long the code and the trust last", () => {
    expect(email.text).toContain("10 minutes");
    expect(email.text).toContain("30 jours");
  });
});

describe("without a first name", () => {
  it("greets without one", () => {
    const email = verificationEmail({ siteUrl: SITE, prenom: null, url: `${SITE}/v` });
    expect(email.text.startsWith("Bonjour,")).toBe(true);
  });
});

describe("escaping", () => {
  it("escapes what a user typed", () => {
    expect(escapeHtml(`<b>"Jo" & 'Al'</b>`)).toBe("&lt;b&gt;&quot;Jo&quot; &amp; &#39;Al&#39;&lt;/b&gt;");
    const email = welcomeFamilyEmail({ siteUrl: SITE, prenom: "<script>", url: `${SITE}/e` });
    expect(email.html).not.toContain("<script>");
  });
});

describe("the founders' decisions (verification-back-office)", () => {
  it("sends the guide's validation e-mail verbatim, with no insurance claim (D-8)", () => {
    const email = profileValidatedEmail({ siteUrl: SITE, prenom: "Julie", url: `${SITE}/espace/professionnelle` });
    expect(email.subject).toBe("Votre profil Berceo est activé");
    expect(email.text).toContain(
      "Votre dossier a été vérifié. Votre profil est maintenant visible et vous pouvez accéder aux demandes de garde dans votre zone. Bienvenue dans le réseau.",
    );
    expect(email.text).toContain(`Voir les demandes disponibles : ${SITE}/espace/professionnelle`);
    expect(email.text.toLowerCase()).not.toMatch(/assur|couvert/);
  });

  it("confirms the receipt of the file, with the delay and the way to her space", () => {
    const email = fileReceivedEmail({ siteUrl: SITE, prenom: "Julie", url: `${SITE}/espace/professionnelle` });
    expect(email.subject).toBe("Votre dossier Berceo est bien reçu");
    expect(email.text).toContain("24 heures ouvrables");
    expect(email.text).toContain(`Voir mon espace : ${SITE}/espace/professionnelle`);
    expect(email.html).toContain(`href="${SITE}/espace/professionnelle"`);
  });

  it("carries the reason of a complément and of a refusal", () => {
    const reason = "Il manque le verso de votre diplôme";
    const complement = complementRequestedEmail({ siteUrl: SITE, prenom: "Julie", reason, url: `${SITE}/p` });
    expect(complement.text).toContain(
      "Nous avons bien reçu votre dossier. Pour finaliser votre inscription, nous avons besoin d'un complément : Il manque le verso de votre diplôme.",
    );
    expect(complement.text).toContain("Merci de nous transmettre ce document via votre espace personnel.");

    const refusal = profileRefusedEmail({ siteUrl: SITE, prenom: "Julie", reason, url: `${SITE}/e` });
    expect(refusal.text).toContain(
      "Nous avons examiné votre dossier avec attention. Malheureusement, nous ne sommes pas en mesure d'activer votre profil pour la raison suivante : Il manque le verso de votre diplôme.",
    );
  });

  it("closes the reason with one full stop, whatever the founder typed", () => {
    const email = profileRefusedEmail({ siteUrl: SITE, prenom: "Julie", reason: "Diplôme illisible. ", url: `${SITE}/e` });
    expect(email.text).toContain("raison suivante : Diplôme illisible.\n");
  });

  it("leaves no placeholder and no contact address (D-51)", () => {
    for (const email of [
      complementRequestedEmail({ siteUrl: SITE, prenom: "Julie", reason: "Le verso", url: `${SITE}/p` }),
      profileRefusedEmail({ siteUrl: SITE, prenom: "Julie", reason: "Le diplôme", url: `${SITE}/e` }),
    ]) {
      expect(email.text).not.toMatch(/\[|\{|@|contactez/i);
    }
  });

  it("escapes the reason in the HTML", () => {
    const email = profileRefusedEmail({ siteUrl: SITE, prenom: "Julie", reason: "<img src=x>", url: `${SITE}/e` });
    expect(email.html).not.toContain("<img src=x>");
    expect(email.html).toContain("&lt;img src=x&gt;");
  });
});

describe("urgent request e-mail", () => {
  const email = urgentRequestEmail({ siteUrl: SITE, prenom: "Julie", url: LIST, request: IXELLES });

  it("says it is urgent, where and when, in its subject", () => {
    expect(email.subject).toBe("Demande urgente à Ixelles pour le 30/09/2026");
  });

  it("names the night and the children, and leads to the list", () => {
    expect(email.text).toContain("pour la nuit du 30/09/2026 de 20h00 à 7h00. Un bébé de trois mois.");
    expect(email.text).toContain(`Voir les demandes disponibles : ${LIST}`);
  });

  it("carries no price (D-3, D-4)", () => {
    expect(email.text).not.toContain("€");
  });
});

describe("digest e-mail", () => {
  it("lists every request once, with a subject that counts them", () => {
    const email = requestDigestEmail({ siteUrl: SITE, prenom: "Julie", url: LIST, requests: [IXELLES, UCCLE] });
    expect(email.subject).toBe("2 nouvelles demandes de garde dans votre zone");
    expect(email.text).toContain("Ixelles, nuit du 30/09/2026 de 20h00 à 7h00. Un bébé de trois mois.");
    expect(email.text).toContain("Uccle, nuit du 02/10/2026 de 21h00 à 8h00. Jumeaux de six semaines.");
    expect(email.text).toContain(`Voir les demandes disponibles : ${LIST}`);
  });

  // Spec (demande-nuits-regulieres): a series is one line with its nights; the count is one per night.
  it("shows a series as one line with its nights, and counts each night", () => {
    const email = requestDigestEmail({ siteUrl: SITE, prenom: "Julie", url: LIST, requests: [SERIE, UCCLE] });
    expect(email.subject).toBe("4 nouvelles demandes de garde dans votre zone");
    expect(email.text).toContain(
      "Ixelles, 3 nuits régulières de 20h00 à 7h00 : 02/11/2026, 05/11/2026 et 09/11/2026. Un bébé de trois mois.",
    );
    expect(email.text).toContain("Uccle, nuit du 02/10/2026 de 21h00 à 8h00. Jumeaux de six semaines.");
  });

  it("speaks of one request when there is one", () => {
    const email = requestDigestEmail({ siteUrl: SITE, prenom: "Julie", url: LIST, requests: [IXELLES] });
    expect(email.subject).toBe("Une nouvelle demande de garde dans votre zone");
    expect(email.text).toContain("Une nouvelle demande a été publiée");
  });
});

/**
 * Spec (candidature-et-reservation, D-8, D-71, D-78): the guide's answer and
 * booking e-mails verbatim, the family's without its insurance sentence, the
 * professional's ending « Bonne nuit. »; the priority e-mail names no family.
 */
describe("the answer and the booking e-mails", () => {
  it("tells the family who answered, for which night, with a button to her profile", () => {
    const url = `${SITE}/espace/famille/professionnelles/p1?demande=r1`;
    const email = newAnswerEmail({
      siteUrl: SITE,
      prenom: "Julie",
      professionnelle: { prenom: "Emma", profession: "sage-femme" },
      date: "30/09/2026",
      url,
    });
    expect(email.subject).toBe("Emma a répondu à votre demande");
    expect(email.text).toContain(
      "Emma, sage-femme, a postulé pour votre garde du 30/09/2026. Consultez son profil et confirmez votre choix.",
    );
    expect(email.text).toContain(`Voir le profil de Emma : ${url}`);
    // An answer at the family's times says nothing about the hours (JAM-306).
    expect(email.text).not.toContain("heure de début");
  });

  it("adds one sentence when her answer proposes another start (JAM-306)", () => {
    const email = newAnswerEmail({
      siteUrl: SITE,
      prenom: "Julie",
      professionnelle: { prenom: "Emma", profession: "sage-femme" },
      date: "30/09/2026",
      url: `${SITE}/espace/famille/professionnelles/p1?demande=r1`,
      horaireAdapte: true,
    });
    expect(email.text).toContain("Emma, sage-femme, a postulé pour votre garde du 30/09/2026.");
    expect(email.text).toContain(
      "Emma propose une autre heure de début. Vous la verrez sur sa réponse, et vous l'acceptez ou non au moment de réserver.",
    );
  });

  it("confirms the family's booking without the insurance sentence", () => {
    const email = bookingFamilyEmail({
      siteUrl: SITE,
      prenom: "Julie",
      professionnelle: "Emma",
      date: "30/09/2026",
      heure: "20h00",
      url: `${SITE}/b`,
    });
    expect(email.subject).toBe("Votre garde du 30/09/2026 est confirmée ✓");
    expect(email.text).toContain(
      "Tout est prêt. Emma sera chez vous le 30/09/2026 à partir de 20h00. L'adresse lui a été transmise.",
    );
    expect(email.text).toContain(`Voir les détails de ma réservation : ${SITE}/b`);
    expect(email.text.toLowerCase()).not.toMatch(/assur|couvert/);
  });

  it("gives each night of a regular request its own start when the starts differ (JAM-351)", () => {
    const email = bookingFamilyEmail({
      siteUrl: SITE,
      prenom: "Julie",
      professionnelle: "Emma",
      date: "02/11/2026, 05/11/2026, 09/11/2026",
      heure: "20h00",
      nuits: [
        { date: "02/11/2026", heure: "20h00" },
        { date: "05/11/2026", heure: "21h30" },
        { date: "09/11/2026", heure: "20h00" },
      ],
      url: `${SITE}/b`,
    });
    expect(email.subject).toBe("Votre garde du 02/11/2026, 05/11/2026, 09/11/2026 est confirmée ✓");
    expect(email.text).toContain(
      "Tout est prêt. Emma sera chez vous le 02/11/2026 à partir de 20h00, le 05/11/2026 à partir de 21h30 et le 09/11/2026 à partir de 20h00. L'adresse lui a été transmise.",
    );
  });

  it("confirms the professional's garde, ending « Bonne nuit. »", () => {
    const email = bookingProfessionalEmail({
      siteUrl: SITE,
      prenom: "Emma",
      prenomFamille: "Sophie",
      date: "30/09/2026",
      url: `${SITE}/g`,
    });
    expect(email.subject).toBe("Garde confirmée : 30/09/2026 chez Sophie");
    expect(email.text).toContain(
      "Votre garde du 30/09/2026 est confirmée. L'adresse et les coordonnées de la famille vous ont été transmises. Bonne nuit.",
    );
    expect(email.text).toContain(`Voir les détails de la garde : ${SITE}/g`);
  });

  it("tells a declined professional the night and leads to the list", () => {
    const email = notRetainedEmail({ siteUrl: SITE, prenom: "Julie", url: LIST, request: IXELLES });
    expect(email.subject).toBe("Votre disponibilité pour la garde du 30/09/2026");
    expect(email.text).toContain("30/09/2026 de 20h00 à 7h00");
    expect(email.text).toContain(`Voir les demandes disponibles : ${LIST}`);
  });

  it("sends a priority request with the night and the children, and no family name", () => {
    const email = priorityRequestEmail({ siteUrl: SITE, prenom: "Julie", url: LIST, request: IXELLES });
    expect(email.subject).toBe("Une famille vous envoie sa demande en priorité");
    expect(email.text).toContain("Une famille de Ixelles vous a choisie pour la nuit du 30/09/2026 de 20h00 à 7h00. Un bébé de trois mois.");
    expect(email.text).toContain(`Voir la demande : ${LIST}`);
  });

  // Spec (demande-nuits-regulieres, D-71): regular nights sent in priority are one e-mail with every night.
  it("sends regular nights in priority as one e-mail with every night, answered once (JAM-302)", () => {
    const email = priorityRequestEmail({ siteUrl: SITE, prenom: "Julie", url: LIST, request: SERIE });
    expect(email.subject).toBe("Une famille vous envoie sa demande en priorité");
    expect(email.text).toContain(
      "Une famille de Ixelles vous a choisie pour 3 nuits régulières de 20h00 à 7h00 : 02/11/2026, 05/11/2026 et 09/11/2026. Un bébé de trois mois.",
    );
    expect(email.text).toContain("Vous répondez une seule fois, pour toutes les nuits de la demande.");
  });
});

describe("the fee's refund e-mail (frais-de-service, D-103)", () => {
  it("says the garde could not be booked and the whole fee is refunded, with a button to her request", () => {
    const email = refundFamilyEmail({ siteUrl: SITE, prenom: "Julie", date: "30/09/2026", montant: "4,11 €", url: `${SITE}/d` });
    expect(email.subject).toBe("Votre garde du 30/09/2026 n'a pas pu être confirmée");
    expect(email.text).toContain("La garde du 30/09/2026 n'a donc pas pu être réservée.");
    expect(email.text).toContain("La somme de 4,11 € vous est intégralement remboursée.");
    expect(email.text).toContain(`Voir ma demande : ${SITE}/d`);
  });

  it("refunds the card part and gives the credit part back to her credit (credits-au-paiement)", () => {
    const email = refundFamilyEmail({
      siteUrl: SITE,
      prenom: "Julie",
      date: "30/09/2026",
      montant: "2,50 €",
      credit: "2,00 €",
      url: `${SITE}/d`,
    });
    expect(email.text).toContain("La somme de 2,50 € vous est intégralement remboursée.");
    expect(email.text).toContain("La part réglée avec votre crédit Berceo, 2,00 €, revient à votre crédit.");
  });

  it("names no card refund when a credit paid the whole fee", () => {
    const email = refundFamilyEmail({
      siteUrl: SITE,
      prenom: "Julie",
      date: "30/09/2026",
      montant: null,
      credit: "4,50 €",
      url: `${SITE}/d`,
    });
    expect(email.text).not.toContain("intégralement remboursée");
    expect(email.text).toContain("La part réglée avec votre crédit Berceo, 4,50 €, revient à votre crédit.");
  });
});

describe("the booking e-mail names no fee (JAM-623)", () => {
  const base = { siteUrl: SITE, prenom: "Julie", professionnelle: "Emma", date: "30/09/2026", heure: "20h00", url: `${SITE}/b` };

  it("says nothing about a service fee or a credit", () => {
    const text = bookingFamilyEmail(base).text;
    expect(text).not.toContain("frais de service");
    expect(text).not.toContain("crédit Berceo");
  });
});

describe("the new-message e-mail (messagerie, D-90)", () => {
  const url = `${SITE}/espace/professionnelle/messages/c1`;
  const email = newMessageEmail({ siteUrl: SITE, prenom: "Emma", auteur: "Sophie", date: "30/09/2026", url });

  it("names who wrote and the night, and links to the conversation", () => {
    expect(email.subject).toBe("Sophie vous a écrit");
    expect(email.text).toContain(
      "Sophie vous a écrit au sujet de la garde du 30/09/2026. Vous pouvez lui répondre sur Berceo.",
    );
    expect(email.text).toContain(`Lire le message : ${url}`);
  });
});

/**
 * Spec (cycle-de-garde-et-annulation, D-2, D-105 to D-108, D-111): each
 * cancellation e-mails the other side; the family's says the fee is refunded
 * only when she paid one; the absent side is told an absence was recorded; the
 * reminder of the day before goes to both; both confirmations and both
 * reminders carry the platform line, with no insurance wording, and nothing
 * else does.
 */
describe("the garde's e-mails (cycle-de-garde-et-annulation)", () => {
  const CADRE =
    "Berceo est un intermédiaire : la rémunération de la professionnelle se fait directement entre vous, après la garde.";

  it("carries the platform line in both confirmations and both reminders only", () => {
    const withLine = ["booking (family)", "booking (professional)", "reminder (family)", "reminder (professional)"];
    for (const [name, email] of all) {
      expect(email.text.includes(CADRE)).toBe(withLine.includes(name));
    }
    expect(CADRE.toLowerCase()).not.toMatch(/assur|couvert/);
  });

  it("tells the professional the family cancelled, and leads to her gardes", () => {
    const email = gardeCancelledByFamilyEmail({ siteUrl: SITE, prenom: "Emma", prenomFamille: "Sophie", date: "30/09/2026", url: `${SITE}/g` });
    expect(email.subject).toBe("Garde du 30/09/2026 annulée");
    expect(email.text).toContain("Sophie a annulé la garde du 30/09/2026.");
    expect(email.text).toContain(`Voir mes gardes : ${SITE}/g`);
  });

  it("tells the family the professional cancelled, with no fee and no credit (JAM-623)", () => {
    const input = { siteUrl: SITE, prenom: "Julie", professionnelle: "Emma", date: "30/09/2026", url: `${SITE}/b` };
    const email = gardeCancelledByProfessionalEmail(input);
    expect(email.subject).toBe("Votre garde du 30/09/2026 est annulée");
    expect(email.text).toContain("Emma a annulé la garde du 30/09/2026.");
    expect(email.text).toContain("republier votre demande");
    expect(email.text).not.toMatch(/crédit|frais|rembours/);
  });

  it("tells the absent side who reported the absence, for which night", () => {
    const email = absenceReportedEmail({ siteUrl: SITE, prenom: "Julie", auteur: "Emma", date: "30/09/2026", url: `${SITE}/b` });
    expect(email.subject).toBe("Une absence a été signalée pour la garde du 30/09/2026");
    expect(email.text).toContain("Emma nous a signalé votre absence lors de la garde du 30/09/2026.");
    expect(email.text).toContain("vous pouvez le contester depuis la garde pendant 24 heures");
  });

  it("reminds each side of tomorrow's garde, the hour and the other's first name", () => {
    const family = reminderFamilyEmail({ siteUrl: SITE, prenom: "Julie", professionnelle: "Emma", date: "30/09/2026", heure: "20h00", url: `${SITE}/b` });
    expect(family.subject).toBe("Rappel : votre garde du 30/09/2026");
    expect(family.text).toContain("Emma sera chez vous demain, le 30/09/2026, à partir de 20h00.");
    expect(family.text).toContain(`Voir les détails de ma réservation : ${SITE}/b`);
    const professional = reminderProfessionalEmail({
      siteUrl: SITE,
      prenom: "Emma",
      prenomFamille: "Sophie",
      date: "30/09/2026",
      heure: "20h00",
      url: `${SITE}/g`,
    });
    expect(professional.subject).toBe("Rappel : votre garde du 30/09/2026 chez Sophie");
    expect(professional.text).toContain("Vous êtes attendue demain, le 30/09/2026, à partir de 20h00, chez Sophie.");
    expect(professional.text).toContain(`Voir les détails de la garde : ${SITE}/g`);
  });
});

describe("the invitation to rate (avis-etoiles, D-120)", () => {
  it("sends the family the guide's post-garde e-mail verbatim, with the 14 days", () => {
    const email = ratingFamilyEmail({ siteUrl: SITE, prenom: "Julie", professionnelle: "Emma", url: `${SITE}/b/avis` });
    expect(email.subject).toBe("Votre garde avec Emma est terminée : partagez votre retour");
    expect(email.text).toContain(
      "La garde de Emma s'est terminée. Votre retour nous aide à maintenir la qualité du réseau Berceo. Cela prend moins de 2 minutes.",
    );
    expect(email.text).toContain(`Laisser un avis : ${SITE}/b/avis`);
    expect(email.text).toContain("Vous pouvez donner votre avis pendant 14 jours.");
  });

  it("sends the professional hers, naming the family and the night", () => {
    const email = ratingProfessionalEmail({
      siteUrl: SITE,
      prenom: "Emma",
      prenomFamille: "Sophie",
      date: "30/09/2026",
      url: `${SITE}/g/avis`,
    });
    expect(email.subject).toBe("Votre garde chez Sophie est terminée : partagez votre retour");
    expect(email.text.startsWith("Bonjour Emma,")).toBe(true);
    expect(email.text).toContain("Votre garde du 30/09/2026 chez Sophie s'est terminée.");
    expect(email.text).toContain(`Laisser un avis : ${SITE}/g/avis`);
  });
});

describe("the founders' message (back-office-admin, D-138)", () => {
  const email = contactEmail({
    siteUrl: SITE,
    prenom: "Julie",
    subject: "Votre garde du 12 octobre",
    paragraphs: ["Bonjour de la part de l'équipe.\nUne seconde ligne <b>ici</b>.", "Un second paragraphe."],
  });

  it("keeps the founder's subject and greets by first name", () => {
    expect(email.subject).toBe("Votre garde du 12 octobre");
    expect(email.text.startsWith("Bonjour Julie,")).toBe(true);
  });

  it("carries her paragraphs, escaped, a line break kept inside one, and no button", () => {
    expect(email.html).toContain("Une seconde ligne &lt;b&gt;ici&lt;/b&gt;.");
    expect(email.html).toContain("de la part de l&#39;équipe.<br>Une seconde ligne");
    expect(email.html).not.toContain("<b>ici</b>");
    expect(email.html).not.toContain("border-radius:999px;background");
    expect(email.text).toContain("Un second paragraphe.");
  });

  it("says an answer reaches the team, and signs as the team", () => {
    expect(email.text).toContain("Pour nous répondre, répondez simplement à cet e-mail.");
    expect(email.text).toContain("L'équipe Berceo");
  });
});

describe("the suspension e-mail (JAM-942)", () => {
  const email = accountSuspendedEmail({ siteUrl: SITE, prenom: "Julie", reason: "Document falsifié. " });

  it("gives the reason once closed by one full stop, and how to contest", () => {
    expect(email.subject).toBe("Votre compte Berceo est suspendu");
    expect(email.text).toContain("pour la raison suivante : Document falsifié. Votre profil");
    expect(email.text).not.toContain("..");
    expect(email.text).toContain("répondez simplement à cet e-mail.");
  });

  it("has no button to the space and signs as the team", () => {
    expect(email.html).not.toContain("border-radius:999px;background");
    expect(email.text).not.toContain(`${SITE}/espace`);
    expect(email.text).toContain("L'équipe Berceo");
    expect(email.text).not.toContain("Cordialement");
  });
});

describe("the failed renewal (abonnements-espace-echec-paiement)", () => {
  const input = {
    siteUrl: SITE,
    prenom: "Julie",
    formule: "Parenthèse",
    date: "17/11/2026",
    url: `${SITE}/espace/famille/abonnement`,
  };
  const invoice = "https://invoice.stripe.com/i/acct_1/test_1";

  it("names the plan, the grace period's last day and what stops after it", () => {
    const email = gracePeriodEmail({ ...input, invoiceUrl: invoice });
    expect(email.subject).toBe("Le renouvellement de votre abonnement n'a pas abouti");
    expect(email.text).toContain("Le paiement du renouvellement de votre formule Parenthèse n'a pas abouti.");
    expect(email.text).toContain("Votre abonnement reste actif jusqu'au 17/11/2026 :");
    expect(email.text).toContain("la publication de demandes et l'accès aux profils complets seront suspendus");
    expect(email.text).toContain("Vos gardes confirmées sont maintenues.");
  });

  it("leads to Stripe's page for the unpaid invoice, and names « Votre abonnement » for the card", () => {
    const email = gracePeriodEmail({ ...input, invoiceUrl: invoice });
    expect(email.text).toContain(`Régler maintenant : ${invoice}`);
    expect(email.html).toContain(`href="${invoice}"`);
    expect(email.text).toContain("« Votre abonnement »");
  });

  it("leads to « Votre abonnement » when Stripe gave no invoice page", () => {
    const email = gracePeriodEmail({ ...input, invoiceUrl: null });
    expect(email.text).toContain(`Voir mon abonnement : ${SITE}/espace/famille/abonnement`);
    expect(email.text).not.toContain("Régler maintenant");
  });
});

describe("the founders' cancellation e-mails (annulations-back-office)", () => {
  const family = {
    siteUrl: SITE,
    prenom: "Julie",
    professionnelle: "Emma",
    date: "30/09/2026",
    url: `${SITE}/b`,
  };

  it("tells the family Berceo cancelled, with no credit, and leads to her booking", () => {
    const email = gardeCancelledByBerceoFamilyEmail({ ...family, republish: true });
    expect(email.subject).toBe("Votre garde du 30/09/2026 est annulée");
    expect(email.text).toContain("L'équipe Berceo a annulé votre garde du 30/09/2026 avec Emma.");
    expect(email.text).not.toMatch(/crédit|frais/);
    expect(email.text).toContain("republier votre demande");
    expect(email.text).toContain(`Voir ma réservation : ${SITE}/b`);
  });

  it("names no republishing once the night has started", () => {
    const email = gardeCancelledByBerceoFamilyEmail({ ...family, republish: false });
    expect(email.text).not.toMatch(/crédit|republier|rembours/);
  });

  it("tells the professional Berceo cancelled and she is no longer expected", () => {
    const email = gardeCancelledByBerceoProfessionalEmail({
      siteUrl: SITE,
      prenom: "Emma",
      prenomFamille: "Julie",
      date: "30/09/2026",
      url: `${SITE}/g`,
    });
    expect(email.subject).toBe("Votre garde du 30/09/2026 est annulée");
    expect(email.text).toContain("L'équipe Berceo a annulé la garde du 30/09/2026 chez Julie.");
    expect(email.text).toContain("Vous n'êtes plus attendue cette nuit-là.");
    expect(email.text).not.toMatch(/crédit/);
  });
});

/**
 * Spec (JAM-349): the e-mail of a proposed start changed in place. One line
 * for each night that changed, with the requested start, the new start and
 * the end. A removed proposal reads as a start at the requested time. The
 * e-mail names the professional by her first name only.
 */
describe("the e-mail of a proposed start changed in place (JAM-349)", () => {
  const url = `${SITE}/espace/famille/professionnelles/p1?demande=r1`;
  const base = { siteUrl: SITE, prenom: "Julie", professionnelle: "Emma", url };

  it("gives the three times of the night that changed, and a button to her answer", () => {
    const email = proposalChangedEmail({
      ...base,
      nuits: [{ date: "30/09/2026", demande: "20h00", propose: "21h00", fin: "8h00" }],
      serie: false,
    });
    expect(email.subject).toBe("Emma a modifié l'heure de début proposée");
    expect(email.text).toContain("Emma a modifié l'heure de début de sa réponse pour votre garde du 30/09/2026.");
    expect(email.text).toContain("Début à 21h00 au lieu de 20h00. Fin de la garde à 8h00.");
    expect(email.text).toContain("Vous acceptez ou non cet horaire au moment de réserver.");
    expect(email.text).toContain(`Voir la réponse de Emma : ${url}`);
    expect(email.html).toContain("Début à 21h00 au lieu de 20h00. Fin de la garde à 8h00.");
  });

  it("says she can start at the requested time when the proposal is removed", () => {
    const email = proposalChangedEmail({
      ...base,
      nuits: [{ date: "30/09/2026", demande: "20h00", propose: null, fin: "7h00" }],
      serie: false,
    });
    expect(email.text).toContain("Emma peut maintenant commencer à l'heure demandée, 20h00. Fin de la garde à 7h00.");
    expect(email.text).not.toContain("au lieu de");
    // Nothing is left for the family to accept.
    expect(email.text).not.toContain("Vous acceptez ou non cet horaire");
  });

  it("names each changed night of a regular request, in the order given", () => {
    const email = proposalChangedEmail({
      ...base,
      nuits: [
        { date: "02/10/2026", demande: "19h00", propose: "18h30", fin: "5h30" },
        { date: "05/10/2026", demande: "19h00", propose: null, fin: "6h00" },
      ],
      serie: true,
    });
    expect(email.text).toContain("Emma a modifié l'heure de début de sa réponse pour votre demande régulière.");
    const first = "Nuit du 02/10/2026 : début à 18h30 au lieu de 19h00, fin de la garde à 5h30.";
    const second = "Nuit du 05/10/2026 : début à l'heure demandée, 19h00, fin de la garde à 6h00.";
    expect(email.text.indexOf(first)).toBeGreaterThan(-1);
    expect(email.text.indexOf(second)).toBeGreaterThan(email.text.indexOf(first));
    // One night keeps a proposal: the family still accepts it or not.
    expect(email.text).toContain("Vous acceptez ou non cet horaire au moment de réserver.");
  });

  it("fills every slot of its words", () => {
    const h = emails.fr.horaireModifie;
    for (const slot of ["{propose}", "{demande}", "{fin}"]) {
      expect(h.ligne).toContain(slot);
      expect(h.ligneNuit).toContain(slot);
    }
    for (const line of [h.ligneRetiree, h.ligneNuitRetiree]) {
      expect(line).toContain("{demande}");
      expect(line).toContain("{fin}");
      expect(line).not.toContain("{propose}");
    }
    expect(h.ligneNuit).toContain("{date}");
    expect(h.ligneNuitRetiree).toContain("{date}");
    const email = proposalChangedEmail({
      ...base,
      nuits: [{ date: "30/09/2026", demande: "20h00", propose: "21h00", fin: "8h00" }],
      serie: true,
    });
    expect(email.text).not.toMatch(/\{[a-z]+\}/);
  });
});

describe("the end of a plan (JAM-631)", () => {
  const base = {
    siteUrl: SITE,
    prenom: "Julie",
    url: `${SITE}/espace/famille/abonnement`,
    optOutUrl: `${SITE}/arret-des-mails/4f0c3c8e-1d2b-4c1a-9e5f-0a1b2c3d4e5f`,
  };

  it("names the subscription's plan and leads to « Votre abonnement »", () => {
    const email = planEndedEmail({ ...base, formule: "Parenthèse" });
    expect(email.subject).toBe("Votre abonnement Berceo est terminé");
    expect(email.text).toContain("Votre formule Parenthèse est terminée.");
    expect(email.text).toContain(`Choisir une formule : ${SITE}/espace/famille/abonnement`);
  });

  it("says the one-night plan ended after its night", () => {
    const email = planEndedEmail({ ...base, formule: null });
    expect(email.subject).toBe("Votre formule Une nuit est terminée");
    expect(email.text).toContain("votre formule Une nuit est terminée");
  });

  it("carries the link that stops these e-mails, in the text and the HTML", () => {
    for (const formule of ["Parenthèse", null]) {
      const email = planEndedEmail({ ...base, formule });
      expect(email.text).toContain(base.optOutUrl);
      expect(email.html).toContain(`href="${base.optOutUrl}"`);
      expect(email.html).toContain("Ne plus recevoir ces mails");
    }
  });

  it("names no price and no code (JAM-623)", () => {
    for (const formule of ["Parenthèse", null]) {
      const email = planEndedEmail({ ...base, formule });
      expect(email.text).not.toMatch(/€|%|code/i);
    }
  });
});
