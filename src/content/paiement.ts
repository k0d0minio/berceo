import { catalogue } from "./locale";

/**
 * The payments made before JAM-623. The family pays no service fee since
 * JAM-623 (Jamie, 2026-12-01): « Accepter et réserver » books at once, and no
 * Stripe page opens for a garde. These words serve a Checkout opened before
 * that change: the amount, and the messages the family reads when she comes
 * back from Stripe's page. Every `@relecture` entry is ours, written in the
 * guide's rules (vouvoiement, no exclamation mark, no em dash, no ellipsis)
 * and waiting for Surya. `{name}` slots are filled with `fill()` from ./locale.
 */
export const paiement = catalogue({
  fr: {
    /** Un montant, l'euro après le nombre (« 4,11 € »). */
    montant: "{montant} €",

    /** Au retour de la page de Stripe, sur la page de la demande. */
    retour: {
      /** @relecture Surya — payé, la réservation se termine. */
      enCours: "Votre paiement est reçu, la confirmation de votre garde est en cours.",
      /** @relecture Surya — lien pour recharger la page. */
      actualiser: "Actualiser la page",
      /** @relecture Surya — payé, mais la garde ne peut plus être réservée (D-103). */
      rembourse:
        "Votre garde n'a pas pu être confirmée : la demande ou la réponse a changé pendant le paiement. Le montant payé vous est intégralement remboursé.",
      /** @relecture Surya — payé, pas réservable, et Stripe a refusé le remboursement : l'équipe s'en occupe. */
      remboursementEnAttente:
        "Votre garde n'a pas pu être confirmée : la demande ou la réponse a changé pendant le paiement. Le remboursement n'a pas encore abouti, l'équipe Berceo s'en occupe.",
      /** @relecture Surya — paiement abandonné ou refusé. */
      abandonne: "Le paiement n'a pas abouti. Votre demande reste ouverte.",
      /** @relecture Surya — la réservation n'a pas pu se faire. */
      erreur: "La réservation n'a pas pu se faire. Réessayez dans un instant.",
    },
  },
});
