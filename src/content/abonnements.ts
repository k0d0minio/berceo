import { catalogue } from "./locale";

/**
 * The four family subscriptions, in the order and at the prices of the devis
 * of 27 August 2026 (the answers [4.3]), which the founders' feedback round 1
 * asks the site to carry. `/tarifs` reads them, and the sign-up of the epic
 * `abonnements-familles` reads the same words. The prices are what a visitor
 * reads: Stripe holds the amounts charged. The plans' order is
 * `PLANS` in `src/lib/abonnements/rules.ts`.
 *
 * `espace`, `retour` and `accueil` are the family's page « Votre abonnement »,
 * the notices after Stripe's page and the block on her home
 * (abonnements-catalogue-stripe). `inscription` is the plans' block of the
 * family sign-up, and `accueil.finaliser*` the call on her home when she left
 * the Checkout unpaid (abonnements-inscription-famille). `requis` is the line
 * that takes the place of an action a family without a subscription cannot
 * do (abonnements-acces). `espace.statut`, `espace.alerte`, `espace.gerer*`,
 * `retour.portail` and `accueil.alerte` are the plan's status, the warning
 * after a failed renewal and Stripe's portal
 * (abonnements-espace-echec-paiement). Every `@relecture` entry is ours, written
 * in the guide's rules, and waits for Surya. `{name}` slots are filled with
 * `fill()` from ./locale.
 *
 * `uneNuit` is the one-night plan the founders asked for in their feedback
 * round 2 (JAM-304): a one-off payment of 14,75 €, which opens what a
 * subscription opens for one booking. Its words, `espace.uneNuit` and the
 * notices `retour.nuit*` are ours.
 *
 * @relecture Surya — noms, durées et prix repris du devis.
 */
export const abonnements = catalogue({
  fr: {
    plans: [
      { name: "Découverte", duree: "1 mois", prix: "24,90 €" },
      { name: "Parenthèse", duree: "3 mois", prix: "59,90 €" },
      { name: "Sérénité", duree: "6 mois", prix: "94,90 €" },
      { name: "Premium", duree: "12 mois", prix: "159,90 €" },
    ],

    /**
     * @relecture Surya — le prix par mois d'un abonnement de plus d'un mois, pour comparer
     * les formules (JAM-581). Le total divisé par les mois, arrondi au centime.
     */
    parMois: "soit {prix} par mois",

    /**
     * @relecture Surya — la mention sur la formule de 3 mois, sur `/tarifs`, aux mots des
     * fondatrices (JAM-627). The plan is `POPULAR_PLAN` in `src/lib/abonnements/rules.ts`.
     */
    populaire: "Le plus populaire",

    /** @relecture Surya — le bouton de chaque formule sur `/tarifs`, qui ouvre l'inscription avec cette formule cochée. */
    choisirCetteFormule: "Choisir cette formule",

    /** @relecture Surya — la formule une nuit (retour des fondatrices, tour 2) : le nom est à confirmer. */
    uneNuit: { name: "Une nuit", duree: "une réservation", prix: "14,75 €" },

    espace: {
      /** @relecture Surya — le titre de la page et de l'onglet. */
      titre: "Votre abonnement",
      /** @relecture Surya — l'introduction, avant le choix. */
      intro: "Choisissez la formule qui vous convient. Votre abonnement se renouvelle automatiquement à la fin de chaque période.",
      /** @relecture Surya — la durée d'une formule (« Pour 3 mois »). */
      duree: "Pour {duree}",
      /** Après le paiement : le bouton vers l'étape suivante. */
      suite: {
        /** @relecture Surya — la commune n'est pas encore indiquée. */
        profil: "Compléter mon profil",
        /** @relecture Surya — le profil est complet. */
        demande: "Publier une demande de garde",
      },
      /** @relecture Surya — le bouton qui ouvre la page de paiement. */
      choisir: "Choisir {plan}",
      /** @relecture Surya — la formule choisie à l'inscription, pas encore payée. */
      votreChoix: "Votre choix",
      /** @relecture Surya — le bouton de cette formule : finir le paiement. */
      finaliser: "Finaliser",
      /** @relecture Surya — les moyens de paiement, et la domiciliation après Bancontact. */
      paiement:
        "Vous réglez votre abonnement sur la page sécurisée de Stripe, par Bancontact, par carte, Apple Pay ou Google Pay. Si vous payez par Bancontact, les renouvellements sont prélevés par domiciliation SEPA.",
      /** @relecture Surya — les factures. */
      factures: "Stripe vous envoie chaque facture par e-mail.",
      /** La formule une nuit (JAM-304). */
      uneNuit: {
        /** @relecture Surya — ce qu'est la formule, sous son prix. */
        texte: "Un paiement unique, sans renouvellement. Vous avez le même accès qu'avec un abonnement, pour une réservation.",
        /** @relecture Surya — la formule est payée, aucune réservation encore. */
        active: "Votre formule Une nuit est active. Elle reste ouverte jusqu'à votre prochaine réservation.",
        /** @relecture Surya — la formule couvre une réservation. */
        reservee: "Votre formule Une nuit couvre votre réservation. Elle prend fin après la garde.",
      },
      /** @relecture Surya — le code promo, sur la page de Stripe ; les abonnements seulement (JAM-629). */
      codePromo:
        "Vous avez un code promo ? Vous le saisissez sur la page de paiement de Stripe, pour un abonnement. Il ne s'applique pas à la formule Une nuit.",
      /** @relecture Surya — l'aide en bas de la page : « la FAQ » mène à /faq, « contactez-nous » à /contact. */
      aide: {
        avant: "Une question sur les abonnements ? Consultez ",
        faq: "la FAQ",
        entre: " ou ",
        contact: "contactez-nous",
        apres: ".",
      },
      /** @relecture Surya — la formule en cours. */
      formule: "Votre formule : {plan}",
      /** @relecture Surya — la date du prochain renouvellement. */
      renouvellement: "Prochain renouvellement le {date}",
      /** @relecture Surya — le premier paiement est en cours. */
      enAttente: "Votre premier paiement est en cours de traitement.",
      /** @relecture Surya — le prix de la formule en cours (« 59,90 € pour 3 mois »). */
      prix: "{prix} pour {duree}",
      /** @relecture Surya — la fin d'un abonnement résilié. */
      finLe: "Votre abonnement prend fin le {date}",
      /** Le statut de la formule en cours (abonnements-espace-echec-paiement). */
      statut: {
        /** @relecture Surya — l'abonnement se renouvelle. */
        active: "Statut : actif",
        /** @relecture Surya — résilié, il court jusqu'à la fin de la période. */
        resiliee: "Statut : résiliation programmée",
        /** @relecture Surya — le renouvellement a échoué, pendant les 7 jours de grâce. */
        grace: "Statut : paiement en attente",
        /** @relecture Surya — après les 7 jours de grâce. */
        suspendue: "Statut : suspendu",
      },
      /** @relecture Surya — le bouton vers le portail de Stripe. */
      gerer: "Gérer mon abonnement",
      /** @relecture Surya — ce que permet le portail de Stripe. */
      gererAide:
        "Sur la page sécurisée de Stripe, vous changez de moyen de paiement ou de formule, vous résiliez votre abonnement et vous téléchargez vos factures.",
      /** L'avertissement après un renouvellement qui a échoué (abonnements-espace-echec-paiement). */
      alerte: {
        /** @relecture Surya — pendant les 7 jours de grâce. */
        grace:
          "Le renouvellement de votre abonnement n'a pas abouti. Votre abonnement reste actif jusqu'au {date}. Réglez-le d'ici là pour garder l'accès aux profils complets et à la publication de demandes.",
        /** @relecture Surya — après les 7 jours de grâce. */
        suspendue:
          "Le renouvellement de votre abonnement n'a pas abouti. La publication de demandes et l'accès aux profils complets sont suspendus jusqu'au paiement. Vos gardes confirmées sont maintenues.",
        /** @relecture Surya — le bouton vers la page de Stripe de la facture impayée. */
        regler: "Régler maintenant",
      },
    },

    /** Au retour de la page de Stripe, ou après un refus. */
    retour: {
      /** @relecture Surya — payé, l'abonnement est actif. */
      active: "Merci. Votre abonnement est actif.",
      /** @relecture Surya — payé, la confirmation de Stripe n'est pas encore arrivée. */
      enCours: "Votre paiement est reçu, la confirmation de votre abonnement est en cours.",
      /** @relecture Surya — lien pour recharger la page. */
      actualiser: "Actualiser la page",
      /** @relecture Surya — paiement abandonné ou refusé. */
      abandonne: "Le paiement n'a pas abouti. Vous pouvez choisir une formule à nouveau.",
      /** @relecture Surya — un abonnement court déjà. */
      dejaAbonnee: "Vous avez déjà un abonnement en cours.",
      /** @relecture Surya — payé, la formule une nuit est active. */
      nuitActive: "Merci. Votre formule Une nuit est active.",
      /** @relecture Surya — une formule une nuit est déjà ouverte. */
      nuitOuverte: "Votre formule Une nuit est déjà active.",
      /** @relecture Surya — la page de paiement n'a pas pu s'ouvrir. */
      erreur: "La page de paiement n'a pas pu s'ouvrir. Réessayez dans un instant.",
      /** @relecture Surya — le portail de Stripe n'a pas pu s'ouvrir. */
      portail: "La page de gestion de votre abonnement n'a pas pu s'ouvrir. Réessayez dans un instant.",
    },

    /** Le choix de la formule, en tête de l'inscription famille. */
    inscription: {
      /** @relecture Surya — le titre du choix. */
      legende: "Choisissez votre formule",
      /** @relecture Surya — ce que donne une formule, repris de la page Tarifs. */
      donne:
        "Chaque formule vous donne accès aux profils complets des professionnelles et à leur contact. Vous publiez autant de demandes que nécessaire.",
      /** @relecture Surya — la ligne sur la page de paiement de Stripe : l'adresse est confirmée. */
      adresseConfirmee: "Votre adresse e-mail est confirmée.",
      /** @relecture Surya — quand le paiement arrive ; la formule Une nuit est aussi au choix (JAM-581). */
      suite:
        "Vous réglez votre formule sur la page sécurisée de Stripe, après la confirmation de votre adresse e-mail. Un abonnement se renouvelle automatiquement à la fin de chaque période. La formule Une nuit est un paiement unique.",
      /** @relecture Surya — le code promo, sur la page de Stripe ; les abonnements seulement (JAM-629). */
      codePromo:
        "Vous avez un code promo : vous le saisissez sur la page de paiement de Stripe, pour un abonnement. Il ne s'applique pas à la formule Une nuit.",
    },

    /** Le bloc de l'accueil de l'espace famille. */
    accueil: {
      /** @relecture Surya — le titre du bloc. */
      titre: "Votre abonnement",
      /** @relecture Surya — l'invitation à choisir une formule. */
      choisir: "Choisissez la formule d'abonnement qui vous convient.",
      /** @relecture Surya — le bouton vers les formules. */
      voir: "Voir les formules",
      /** @relecture Surya — le lien vers la page de l'abonnement. */
      gerer: "Voir mon abonnement",
      /** @relecture Surya — la formule choisie à l'inscription, pas encore réglée. */
      finaliserTexte: "Vous avez choisi la formule {plan}. Il reste à régler votre abonnement.",
      /** @relecture Surya — le bouton qui rouvre la page de paiement. */
      finaliser: "Finaliser mon abonnement",
      /** @relecture Surya — le lien vers les quatre formules. */
      autreFormule: "Choisir une autre formule",
      /** @relecture Surya — la formule Une nuit choisie à l'inscription, pas encore réglée (JAM-581). */
      finaliserNuitTexte: "Vous avez choisi la formule {plan}. Il reste à la régler.",
      /** @relecture Surya — le bouton qui rouvre la page de paiement de la formule Une nuit (JAM-581). */
      finaliserNuit: "Finaliser ma formule",
      /** @relecture Surya — un renouvellement a échoué (abonnements-espace-echec-paiement). */
      alerte: "Le renouvellement de votre abonnement n'a pas abouti.",
    },

    /** Le bloc de Mon espace tant que la formule n'est pas réglée ou que la commune manque. */
    avant: {
      /** @relecture Surya — le titre du bloc, avant la première demande. */
      titre: "Avant votre première demande",
      /** @relecture Surya — première étape : la formule. */
      formule: "Régler votre formule",
      /** @relecture Surya — seconde étape : la commune. */
      commune: "Indiquer votre commune",
      /** @relecture Surya — étape faite, avec une coche. */
      fait: "Fait",
      /** @relecture Surya — étape à faire. */
      aFaire: "À faire",
    },

    /** La ligne à la place d'une action réservée aux familles abonnées. */
    requis: {
      /** @relecture Surya — l'action fermée est nommée par la page ({action}) ; réservée aux familles abonnées. */
      texte: "Pour {action}, il faut être une famille abonnée.",
      /** @relecture Surya — le lien vers les formules. */
      lien: "Choisir mon abonnement",
      /** @relecture Surya — la mention sous « Publier » sur Mon espace, tant que la formule n'est pas réglée. */
      mention: "Formule réglée requise",
      /** @relecture Surya — ce que la formule ouvre, sur les deux pages « Publier ». */
      ouvre:
        "Une formule réglée vous permet de publier des demandes de garde, urgentes ou non, et de les adresser aux professionnelles.",
      /** Les huit actions que `texte` nomme ({action}), chacune réservée aux familles abonnées. */
      actions: {
        /** @relecture Surya — l'action fermée sur une demande qui a des réponses. */
        accepter: "accepter une réponse et réserver",
        /** @relecture Surya — l'action fermée sur une demande encore modifiable. */
        modifier: "modifier votre demande",
        /** @relecture Surya — l'action fermée sur une demande à republier. */
        republier: "republier cette demande",
        /** @relecture Surya — l'action fermée dans une conversation. */
        message: "envoyer un message",
        /** @relecture Surya — l'action fermée sur le profil d'une professionnelle. */
        profilPriorite: "voir le profil complet et lui envoyer votre demande en priorité",
        /** @relecture Surya — le début de l'action fermée sur la page de priorité ; le prénom en lien suit. */
        prioriteA: "envoyer votre demande en priorité à",
        /** @relecture Surya — l'action fermée sur la liste des professionnelles. */
        ajouterListe: "ajouter une professionnelle à votre liste",
        /** @relecture Surya — l'action fermée sur la recherche. */
        voirProfils: "voir le profil complet des professionnelles",
      },
    },

    /** « Ne plus recevoir ces mails », le lien au pied des e-mails de fin de formule (JAM-631). */
    arretMails: {
      /** @relecture Surya — titre de la page. */
      title: "Les e-mails de fin de formule",
      /** @relecture Surya — la question, avant le clic. */
      texte:
        "Berceo vous envoie un e-mail quand votre abonnement ou votre formule Une nuit se termine. Vous pouvez arrêter ces e-mails. Les e-mails de vos réservations, de vos avis et de votre compte continuent.",
      /** @relecture Surya — bouton. */
      confirmer: "Ne plus recevoir ces mails",
      /** @relecture Surya — après le clic. */
      fait: "C'est noté. Vous ne recevrez plus d'e-mail à la fin de vos formules.",
      /** @relecture Surya — un lien qui ne correspond à aucun compte. */
      inconnu: "Ce lien n'est pas valide. Vous pouvez nous écrire depuis la page Contact.",
    },
  },
});
