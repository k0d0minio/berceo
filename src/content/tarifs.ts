import { catalogue } from "./locale";

/**
 * `/tarifs`. The founders' feedback round 1 brings back the four family
 * subscriptions of the devis (their names and prices in `abonnements.ts`) and
 * sets the professional's night rate from 130 €, with no ceiling (the answers
 * [4.1]). The rate is paid to her directly (D-1). The founders' feedback
 * round 2 adds the one-night plan at 14,75 € (JAM-304, `uneNuit` in
 * `abonnements.ts`). The family pays no service fee: the subscriptions are
 * enough (JAM-623, Jamie, 2026-12-01). No other amount appears.
 *
 * Every entry is ours and tagged.
 */
export const tarifs = catalogue({
  fr: {
    meta: {
      /** @relecture Surya — titre réécrit d'après le retour des fondatrices. */
      title: "Tarifs et abonnements d'une garde de nuit bébé | Berceo",
      /** @relecture Surya — meta réécrite sans les frais de service (JAM-623). */
      description:
        "Quatre abonnements de 1 à 12 mois ou une formule Une nuit, et un tarif de nuit fixé par chaque professionnelle à partir de 130 €, payé directement.",
    },

    /** @relecture Surya — H1. */
    title: "Tarifs d'une garde de nuit à domicile",
    /** @relecture Surya — introduction réécrite sans les frais de service (JAM-623). */
    intro:
      "Le prix d'une garde de nuit tient en deux éléments : votre abonnement et le tarif de la professionnelle.",

    abonnements: {
      /** @relecture Surya — titre de section. */
      title: "Les abonnements",
      /** @relecture Surya — section rédigée d'après le devis [9.4]. */
      paragraphs: [
        "Un abonnement vous donne accès aux profils complets des professionnelles et à leur contact. Vous publiez autant de demandes que nécessaire.",
        "L'abonnement se renouvelle automatiquement à la fin de sa durée.",
        /** @relecture Surya — la formule une nuit (retour des fondatrices, tour 2). */
        "La formule Une nuit est un paiement unique de 14,75 €, sans renouvellement. Elle vous donne le même accès qu'un abonnement, pour une réservation.",
      ],
    },

    tarif: {
      /** @relecture Surya — section rédigée d'après D-1 et le retour des fondatrices. */
      title: "Le tarif de la professionnelle",
      /** @relecture Surya — idem. */
      paragraphs: [
        "Chaque professionnelle fixe elle-même son tarif de nuit, à partir de 130 €, et son tarif par heure supplémentaire. Vous les voyez sur son profil avant de la choisir.",
        "Vous la rémunérez directement, après la garde. Berceo est un intermédiaire : la plateforme ne perçoit pas ce montant.",
      ],
    },

    /** @relecture Surya — lien vers la FAQ. */
    faq: "Lire les questions fréquentes",
  },
});
