import { describe, expect, it } from "vitest";

import {
  adminActionEnum,
  bookingSideEnum,
  cancellationKindEnum,
  paymentStatusEnum,
  refundReasonEnum,
} from "@/db/schema";
import { deCommune } from "@/lib/recherche/rules";
import { BOOKING_FILTERS, REPORT_FILTERS, REQUEST_FILTERS } from "@/lib/admin/rules";

import { admin } from "./admin";
import { fill, words } from "./locale";
import { professionnelle } from "./professionnelle";

/**
 * Spec (verification-back-office, D-19): the guide's lines for the
 * verification tool and the journal stay verbatim, the validated line in her
 * space is the guide's, and the words name every journal action. The writing
 * rules over the whole admin catalogue are in professionnelle.test.ts.
 */
const a = words(admin);
const p = words(professionnelle);

describe("the guide's lines, verbatim", () => {
  it("keeps the queue's title and columns", () => {
    expect(a.file.titre).toBe("Dossiers en attente de vérification");
    expect(Object.values(a.file.colonnes)).toEqual([
      "Prénom / Nom",
      "Profession",
      "Date d'inscription",
      "Documents déposés",
      "Statut",
    ]);
  });

  it("keeps the three actions and the validation's confirmation", () => {
    expect([a.decisions.valider, a.decisions.complement, a.decisions.refuser]).toEqual([
      "Valider le profil",
      "Demander un complément",
      "Refuser le profil",
    ]);
    expect(a.decisions.confirmation.valider).toBe(
      "Êtes-vous sûre de vouloir valider le profil de {nom} ? Cette action activera son compte et rendra son profil visible.",
    );
  });

  it("keeps the journal's title and columns", () => {
    expect(a.journal.titre).toBe("Journal des actions administratives");
    expect(Object.values(a.journal.colonnes)).toEqual([
      "Date",
      "Heure",
      "Action",
      "Compte concerné",
      "Administrateur",
    ]);
  });

  it("shows her the guide's line once her profile is validated", () => {
    expect(p.messages.valide).toBe(
      "Votre profil Berceo a été validé. Vous pouvez désormais accéder aux demandes de garde dans votre zone. Bienvenue dans le réseau.",
    );
  });
});

describe("the back-office's lines, verbatim (back-office-admin, D-19)", () => {
  it("keeps the overview's title and its four blocks, and adds the subscriptions' and the accounts' after them", () => {
    expect(a.vueEnsemble.titre).toBe("Vue d'ensemble");
    const { abonnements, comptes, ...guide } = a.vueEnsemble.blocs;
    expect(Object.values(guide)).toEqual([
      "Dossiers en attente de validation",
      "Réservations en cours",
      "Signalements à traiter",
      "Paiements récents",
    ]);
    // Ours (abonnements-back-office), not the guide's.
    expect(abonnements).toBe("Abonnements actifs");
    expect(Object.keys(a.vueEnsemble.blocs).at(-1)).toBe("comptes");
    expect(comptes).toBe("Comptes récents");
  });

  it("keeps the search box and the actions on an account", () => {
    expect(a.utilisateurs.recherche).toBe("Rechercher un utilisateur par nom, e-mail ou téléphone");
    expect([
      a.utilisateurs.voirProfil,
      a.actionsCompte.suspendre,
      a.actionsCompte.reactiver,
      a.actionsCompte.contacter,
      a.actionsCompte.supprimer,
    ]).toEqual([
      "Voir le profil",
      "Suspendre le compte",
      "Réactiver le compte",
      "Contacter l'utilisateur",
      "Supprimer le compte",
    ]);
  });

  it("shows the person's name in every confirmation of an act on an account", () => {
    const c = a.actionsCompte.confirmation;
    for (const title of [c.suspendreTitre, c.reactiverTitre, c.supprimerTitre]) expect(title).toContain("{nom}");
    expect(a.actionsCompte.contact.titre).toContain("{nom}");
  });
});

describe("the catalogue covers every key the rules use", () => {
  it("names every filter, report and refusal of the back-office (back-office-admin)", () => {
    for (const filter of BOOKING_FILTERS) expect(a.reservations.filtres[filter]).toBeTruthy();
    for (const filter of REQUEST_FILTERS) expect(a.demandes.filtres[filter]).toBeTruthy();
    for (const kind of cancellationKindEnum.enumValues) {
      for (const side of bookingSideEnum.enumValues) {
        // Berceo cancels; it is never reported absent (annulations-back-office).
        if (side === "berceo") continue;
        expect(a.signalements.types[kind][side]).toBeTruthy();
      }
    }
    expect(a.signalements.types.annulation.berceo).toBeTruthy();
    for (const filter of REPORT_FILTERS) expect(a.signalements.filtres[filter]).toBeTruthy();
    for (const error of ["admin", "supprime", "dejaSuspendu", "nonSuspendu", "gardesAVenir", "nomDifferent", "introuvable", "envoi", "generique"] as const) {
      expect(a.actionsCompte.erreurs[error]).toBeTruthy();
    }
  });

  it("names every journal action", () => {
    for (const action of adminActionEnum.enumValues) expect(a.journal.actions[action]).toBeTruthy();
  });

  it("names every payment status and refund reason (frais-de-service)", () => {
    for (const status of paymentStatusEnum.enumValues) expect(a.paiements.statuts[status]).toBeTruthy();
    for (const reason of refundReasonEnum.enumValues) expect(a.paiements.raisons[reason]).toBeTruthy();
  });

  it("names every queue statut", () => {
    for (const statut of ["enAttente", "complementDemande", "complementRecu", "etudiantes"] as const) {
      expect(a.file.statuts[statut]).toBeTruthy();
    }
  });

  it("points her to no contact address the platform does not have (D-51)", () => {
    expect(p.messages.refuse).not.toMatch(/contact|@/i);
  });
});

describe("the founders' cancellations (annulations-back-office)", () => {
  it("has no « Crédits » entry and no credit to grant (JAM-623)", () => {
    expect(Object.keys(a.nav)).not.toContain("creditsBerceo");
    expect(Object.keys(a.signalements)).not.toContain("accord");
  });

  it("names the founder's note limit in the dialog and in the errors", () => {
    expect(a.reservations.annulation.motifAide).toContain("500");
    expect(a.note.motifLong).toContain("500");
  });

  it("names the night in the cancellation's confirmation, and no credit (JAM-623)", () => {
    expect(a.reservations.annulation.titre).toContain("{date}");
    expect(a.reservations.annulation.description).not.toMatch(/crédit|frais/i);
  });
});

// Spec (JAM-361): the founders' list of communes is in the navigation, and its share link has
// a button to copy it and a link to the public page.
describe("the list of communes (JAM-361)", () => {
  it("has its entry in the navigation, before the journal", () => {
    const entries = Object.keys(a.nav);
    expect(a.nav.communes).toBe("Communes");
    expect(entries.indexOf("communes")).toBe(entries.indexOf("journal") - 1);
  });

  it("names the page, its four columns and the actions of the share link", () => {
    expect(a.communes.titre).toBe("Communes");
    expect(Object.values(a.communes.colonnes)).toEqual([
      "Commune",
      "Codes postaux",
      "Professionnelles validées",
      "Lien à partager",
    ]);
    expect(a.communes.copier).toBe("Copier le lien");
    expect(a.communes.copierDe).toContain("{commune}");
    expect(a.communes.ouvrirDe).toContain("{commune}");
    expect(a.communes.resultats).toContain("{q}");
  });

  it("names a commune that starts with a vowel with « d'» (JAM-989 rule)", () => {
    const { qr } = a.communes;
    const commune = deCommune("Ixelles");
    for (const text of [a.communes.copierDe, a.communes.ouvrirDe, qr.afficher, qr.svgDe, qr.pngDe]) {
      expect(fill(text, { commune })).toContain("d'Ixelles");
    }
    expect(fill(qr.afficher, { commune: deCommune("Schaerbeek") })).toBe("Afficher le code QR de Schaerbeek");
  });

  it("names the QR code, its image and its two downloads", () => {
    const { qr } = a.communes;
    expect(qr.afficher).toContain("{commune}");
    expect([qr.svg, qr.png]).toEqual(["Télécharger en SVG", "Télécharger en PNG"]);
    for (const text of [qr.alt, qr.svgDe, qr.pngDe]) expect(text).toContain("{commune}");
  });
});

// Spec (JAM-887, the UX audit): the tab's title names the person, the pager gives the page count,
// the filtered empty list names its filter, and the settings have their own tab.
describe("the small corrections of the UX audit (JAM-887)", () => {
  it("names the person in the tab's title of a file and of an account", () => {
    expect(fill(a.dossier.titre, { nom: "Awa Diallo" })).toBe("Dossier de Awa Diallo");
    expect(fill(a.compte.titre, { nom: "Awa Diallo" })).toBe("Awa Diallo");
  });

  it("shows the page count and names the pager's navigation", () => {
    expect(fill(a.pages.position, { n: "1", total: "3" })).toBe("Page 1 sur 3");
    expect(a.pages.libelle).toBe("Pages");
  });

  it("names the filter in the empty list of the requests", () => {
    expect(a.demandes.videFiltre.ouverte).toBe("Aucune demande ouverte.");
    expect(Object.keys(a.demandes.videFiltre)).toEqual(Object.keys(a.demandes.filtres).filter((key) => key !== "toutes"));
  });

  it("has an entry for the settings in the navigation, and a role filter on the users", () => {
    expect(a.nav.reglages).toBe("Réglages");
    expect(Object.keys(a.utilisateurs.filtres)).toEqual(["libelle", "tous", "parent", "professionnel"]);
  });
});
