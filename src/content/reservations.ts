import { catalogue } from "./locale";

/**
 * The answer and the booking (candidature-et-reservation): the professional's
 * « Je suis disponible », the family's comparison and choice, the full profile
 * she reads, the priority request, republishing, the récapitulatif and both
 * sides' bookings. Entries marked « guide » are Surya's guide verbatim (« La
 * mise en relation », « La réservation »), « DA » the art direction's card;
 * every `@relecture` entry is ours, written in the guide's rules (vouvoiement,
 * no exclamation mark, no em dash, no ellipsis) and waiting for Surya. The only
 * price is the professional's own rate (D-4); never a word about insurance
 * (D-8) or about how the family pays (D-1). `{name}` slots are filled with
 * `fill()` from ./locale.
 */
export const reservations = catalogue({
  fr: {
    meta: {
      /** @relecture Surya — onglet du profil d'une professionnelle. */
      profil: "Profil de la professionnelle",
      /** @relecture Surya — onglet de l'envoi en priorité. */
      priorite: "Envoyer une demande en priorité",
      /** @relecture Surya — onglet des réservations de la famille. */
      reservations: "Mes réservations",
      /** Guide — le titre du récapitulatif. */
      reservation: "Récapitulatif de votre garde",
      /** @relecture Surya — onglet des gardes de la professionnelle. */
      gardes: "Mes gardes",
      /** @relecture Surya — onglet d'une garde de la professionnelle. */
      garde: "Votre garde",
    },

    /** La ligne de prix de la carte, d'après la DA (« 150€ pour la garde de nuit »), l'euro après le nombre. */
    tarif: "{montant} € pour la garde de nuit",
    /** @relecture Surya — son tarif par heure au-delà des 11 heures de la nuit (profil-tarifs). */
    tarifHeure: "{montant} € par heure supplémentaire",

    professionnelle: {
      /** Guide — le bouton pour postuler. */
      disponible: "Je suis disponible pour cette garde",
      /** Guide — le message de confirmation. */
      confirmation:
        "Votre disponibilité a bien été transmise à la famille. Vous serez notifiée dès qu'elle aura fait son choix.",
      /** @relecture Surya — la carte après sa réponse. */
      repondu: "Vous avez répondu",
      /** @relecture Surya — retirer sa réponse (D-73). */
      retirer: "Retirer ma disponibilité",
      /** @relecture Surya — répondre à une demande régulière, toutes les nuits à la fois (JAM-302). */
      disponibleSerie: "Je suis disponible pour toutes les nuits",
      /** @relecture Surya — une demande régulière qu'elle ne peut pas prendre en entier (JAM-302, Q5). */
      serieIndisponible:
        "Cette demande se prend pour toutes ses nuits. Vous avez déjà une garde confirmée une de ces nuits, vous ne pouvez donc pas y répondre.",
      /** @relecture Surya — après le retrait. */
      retiree: "Votre disponibilité est retirée.",
      /** @relecture Surya — marque d'une demande envoyée en priorité (D-71). */
      prioritaire: "Demande prioritaire",
      /**
       * @relecture Surya et les fondatrices — au-dessus de son tarif sur une
       * demande : ce sont ses propres tarifs, que la famille voit sur sa réponse
       * (JAM-307, le libellé à approuver).
       */
      votreTarif: "Votre tarif, indiqué à la famille si vous répondez",
      /**
       * @relecture Surya et les fondatrices — au-dessus de son tarif sur une
       * demande à laquelle elle a répondu : le tarif enregistré avec sa
       * réponse, celui que la famille voit, même si elle a modifié son profil
       * depuis (JAM-344, le libellé à approuver).
       */
      tarifRepondu: "Votre tarif, indiqué à la famille avec votre réponse",
      /** @relecture Surya — lien de l'accueil vers ses gardes. */
      lienGardes: "Voir mes gardes",
      erreurs: {
        /** @relecture Surya — profil non validé. */
        nonValide: "Votre profil doit être validé pour répondre à une demande.",
        /** @relecture Surya — demande attribuée ou annulée entre-temps. */
        fermee: "Cette demande n'est plus ouverte.",
        /** @relecture Surya — la nuit a commencé. */
        commencee: "Cette garde a déjà commencé.",
        /** @relecture Surya — commune hors de sa zone. */
        horsZone: "Cette demande ne concerne pas les communes où vous intervenez.",
        /** @relecture Surya — la famille a décliné sa réponse (D-70). */
        declinee: "La famille a fait un autre choix pour cette demande.",
        /** @relecture Surya — déjà une garde cette nuit-là (D-73). */
        dejaReservee: "Vous avez déjà une garde confirmée cette nuit-là.",
        /** @relecture Surya — réponse déjà transmise. */
        dejaRepondu: "Vous avez déjà répondu à cette demande.",
        /** @relecture Surya — demande introuvable. */
        introuvable: "Cette demande n'existe plus.",
        /** @relecture Surya — retrait impossible. */
        retrait: "Votre disponibilité ne peut plus être retirée.",
        /** @relecture Surya — l'heure de début proposée n'est pas une heure de la liste (JAM-306). */
        horaire: "L'heure de début proposée n'est pas valable. Choisissez une heure de la liste.",
        /** @relecture Surya — sa réponse n'attend plus : réservée, déclinée ou retirée (JAM-349). */
        modification: "Votre heure de début ne peut plus être modifiée.",
        /** @relecture Surya — elle enregistre l'heure déjà enregistrée (JAM-349). */
        inchange: "Cette heure de début est déjà enregistrée.",
      },
      /** L'horaire adapté, côté professionnelle (retour 2 des fondatrices, JAM-306). */
      horaires: {
        /** @relecture Surya — ouvre le choix d'une autre heure de début. */
        proposer: "Proposer une autre heure de début",
        /** @relecture Surya — ce que la proposition change, et qui décide. */
        aide: "Vous pouvez répondre même si vous ne pouvez pas commencer à l'heure demandée. Indiquez l'heure à laquelle vous pouvez commencer. La durée de la garde ne change pas. La famille accepte ou non votre proposition.",
        /** @relecture Surya — le champ, pour une demande d'une nuit. */
        champ: "Heure de début que vous proposez",
        /** @relecture Surya — le champ d'une nuit d'une demande régulière. */
        champNuit: "Nuit du {date}, demandée à {heure}",
        /** @relecture Surya — le choix par défaut : l'heure de la famille. */
        demandee: "L'heure demandée ({heure})",
        /** @relecture Surya — une heure proposée, avec la fin de la garde qui en découle. */
        option: "{heure}, fin de la garde à {fin}",
        /** @relecture Surya — sa proposition enregistrée, sur la carte d'une demande d'une nuit. */
        votreProposition: "Vous avez proposé de commencer à {propose} au lieu de {demande}. La garde se terminerait à {fin}.",
        /** @relecture Surya — sa proposition enregistrée pour une nuit d'une demande régulière. */
        votrePropositionNuit: "Vous avez proposé de commencer à {propose} au lieu de {demande}, fin à {fin}.",
        /** @relecture Surya — sous sa proposition : elle se modifie sur la carte, sans retirer sa disponibilité (JAM-349). */
        changer: "Vous pouvez modifier ou retirer cette proposition ci-dessous, tant que la famille n'a pas réservé.",
        /** @relecture Surya — ouvre la modification de sa proposition enregistrée (JAM-349). */
        modifier: "Modifier l'heure de début proposée",
        /** @relecture Surya — ce que la modification change, et comment retirer sa proposition (JAM-349). */
        aideModifier: "Choisissez une autre heure de début, ou l'heure demandée pour retirer votre proposition. Votre disponibilité reste transmise. La famille est prévenue de la modification.",
        /** @relecture Surya — le bouton qui enregistre la modification (JAM-349). */
        enregistrer: "Enregistrer l'heure de début",
        /** @relecture Surya — après la modification (JAM-349). */
        modifiee: "Votre heure de début est enregistrée. La famille est prévenue.",
      },
    },

    famille: {
      /** Guide — le titre de la section. */
      reponsesTitre: "Les professionnelles qui ont répondu à votre demande",
      /** Guide — lien vers le profil. */
      voirProfil: "Voir le profil complet",
      /** Guide — bouton de choix. */
      accepter: "Accepter et réserver",
      /** @relecture Surya — le bouton « Accepter et réserver » pendant que la réservation se fait. */
      enCours: "Réservation en cours",
      /** @relecture Surya — aucune réponse encore. */
      aucuneReponse:
        "Aucune professionnelle n'a encore répondu à votre demande. Vous recevrez un e-mail à chaque réponse.",
      /** @relecture Surya — une réponse, sur la carte de « Mes demandes ». */
      uneReponse: "Une professionnelle a répondu",
      /** @relecture Surya — plusieurs réponses. */
      reponses: "{n} professionnelles ont répondu",
      /** @relecture Surya — adresse manquante pour réserver (D-77). */
      adresseRequise:
        "Pour réserver, indiquez d'abord votre adresse dans votre profil. Elle ne sera communiquée qu'à la professionnelle choisie, une fois la réservation confirmée.",
      /** @relecture Surya — lien vers le profil pour l'adresse. */
      completerAdresse: "Compléter mon adresse",
      /** @relecture Surya — modification verrouillée par une réponse (D-76). */
      verrou:
        "Des professionnelles ont répondu à cette demande, elle ne peut donc plus être modifiée. Si aucune réponse ne vous convient, vous pouvez la republier.",
      /** @relecture Surya — une demande régulière verrouillée par une réponse (JAM-302). */
      verrouSerie:
        "Une professionnelle a répondu à cette demande, elle ne peut donc plus être modifiée. Pour la changer, annulez-la et publiez une nouvelle demande.",
      /** @relecture Surya — chaque réponse vaut pour toutes les nuits (JAM-302). */
      reponsesSerie: "Chaque professionnelle ci-dessous a répondu pour toutes les nuits de votre demande.",
      /** @relecture Surya — lien d'une demande attribuée vers sa réservation. */
      voirReservation: "Voir ma réservation",
      /** @relecture Surya — photo d'une professionnelle. */
      photo: "Photo {deprenom}",
      erreurs: {
        /** @relecture Surya — demande attribuée, annulée ou commencée entre-temps. */
        nonModifiable: "Cette demande ne peut plus être réservée.",
        /** @relecture Surya — réponse retirée entre-temps. */
        indisponible: "Cette professionnelle n'est plus disponible pour cette garde.",
        /** @relecture Surya — deux réservations en même temps. */
        conflit: "Cette garde vient d'être réservée ou n'est plus disponible. Rechargez la page.",
        /** @relecture Surya — réponse introuvable. */
        introuvable: "Cette réponse n'existe plus.",
        /** @relecture Surya — adresse manquante (D-77). */
        adresse:
          "Pour réserver, indiquez d'abord votre adresse dans votre profil. Elle ne sera communiquée qu'à la professionnelle choisie, une fois la réservation confirmée.",
        /** @relecture Surya — republication impossible. */
        republication: "Cette demande ne peut plus être republiée.",
        /** @relecture Surya — l'horaire proposé n'est pas celui que la famille a confirmé (JAM-306). */
        horaires:
          "L'horaire proposé par cette professionnelle n'a pas été confirmé ou a changé. Relisez sa réponse, puis confirmez l'horaire proposé pour réserver.",
      },
      /** L'horaire adapté, côté famille (retour 2 des fondatrices, JAM-306). */
      horaires: {
        /** @relecture Surya — marque d'une réponse qui propose une autre heure de début. */
        marque: "Horaire adapté",
        /** @relecture Surya — titre du bloc, sur la réponse et dans le récapitulatif. */
        titre: "{prenom} propose une autre heure de début",
        /** @relecture Surya — la proposition, pour une demande d'une nuit. */
        ligne: "Début à {propose} au lieu de {demande}. Fin de la garde à {fin}.",
        /** @relecture Surya — la proposition pour une nuit d'une demande régulière. */
        ligneNuit: "Nuit du {date} : début à {propose} au lieu de {demande}, fin à {fin}.",
        /** @relecture Surya — ce que la proposition change, et comment la refuser. */
        explication:
          "La durée de la garde ne change pas. Si vous réservez {prenom}, la garde aura lieu à cet horaire. Si cet horaire ne vous convient pas, ne réservez pas cette réponse : vous pouvez écrire à {prenom} ou choisir une autre professionnelle.",
        /** @relecture Surya — la case à cocher du récapitulatif : l'accord explicite de la famille. */
        accepter: "J'accepte l'horaire proposé par {prenom}.",
        /** @relecture Surya — la case n'est pas cochée. */
        accepterRequis: "Cochez la case pour accepter l'horaire proposé avant de confirmer.",
      },
    },

    /** L'horaire d'une garde réservée avec une heure de début proposée par la professionnelle (JAM-306). */
    horaireConvenu: {
      /** @relecture Surya — sur la carte d'une garde, pour les deux côtés et les fondatrices. */
      ligne: "Horaire adapté : début demandé à {demande}, début convenu à {convenu}.",
      /** @relecture Surya — libellé du récapitulatif d'une réservation : l'heure de début que la famille avait demandée. */
      demandee: "Heure de début demandée",
    },

    /** « Accepter et réserver » et la page de réservation. */
    recapitulatif: {
      /** Guide. */
      titre: "Récapitulatif de votre garde",
      /** @relecture Surya — les libellés des éléments que le guide demande d'afficher. */
      libelles: {
        date: "Date",
        /** @relecture Surya — les nuits d'une demande régulière (JAM-302). */
        dates: "Dates",
        /** @relecture Surya — le nombre de nuits d'une demande régulière (JAM-302). */
        nuits: "Nuits",
        heure: "Heure",
        duree: "Durée",
        professionnelle: "Professionnelle",
        profession: "Profession",
        tarif: "Tarif de la garde",
        /** @relecture Surya — profil-tarifs. */
        tarifHeure: "Heure supplémentaire",
        telephone: "Téléphone",
        /** @relecture Surya — les enfants de la demande, retour 1 des fondatrices. */
        enfants: "Enfants",
        /** @relecture Surya — l'alimentation des enfants, retour 1 des fondatrices. */
        alimentation: "Alimentation",
      },
      /** @relecture Surya — les heures de la garde. */
      heures: "de {debut} à {fin}",
      /** @relecture Surya — la durée standard (le guide : 11 heures). */
      duree: "{n} heures",
      /** @relecture Surya — la durée avec une heure supplémentaire (retour 1). */
      dureeUneSupplementaire: "{n} heures et 1 heure supplémentaire",
      /** @relecture Surya — la durée avec des heures supplémentaires (retour 1). */
      dureeSupplementaires: "{n} heures et {extra} heures supplémentaires",
      /** @relecture Surya — les heures d'une demande régulière dont les nuits diffèrent (JAM-303). */
      heuresDifferentes: "Différentes selon la nuit, indiquées avec chaque date",
      /** @relecture Surya — la durée d'une demande régulière dont les nuits diffèrent (JAM-303). */
      dureeDifferente: "Différente selon la nuit",
      /** @relecture Surya — la durée avec une demi-heure supplémentaire (retour 2, JAM-303). */
      dureeDemiHeure: "{n} heures et 30 minutes supplémentaires",
      /** @relecture Surya — la durée avec des heures et une demi-heure supplémentaires (retour 2, JAM-303). */
      dureeSupplementairesTrente: "{n} heures et {extra} h 30 supplémentaires",
      /** @relecture Surya — la famille règle la garde directement, sans dire comment (D-1). */
      paiement: "Vous réglez la garde directement à la professionnelle.",
      /** @relecture Surya — réponse qui confirme (vert, D-24) et réserve la garde tout de suite, sans frais (JAM-623). */
      confirmer: "Confirmer la réservation",
      /** @relecture Surya — réponse qui renonce (rouge, D-24). */
      renoncer: "Revenir aux réponses",
    },

    profil: {
      /** DA — la mention de la carte profil. */
      verifie: "Profil vérifié par Berceo",
      /** @relecture Surya — ses communes. */
      zone: "Communes où elle intervient",
      /** Le mot des fondatrices (retour 1, onboarding-retour-1). */
      formations: "Formations complémentaires",
      /** @relecture Surya — les langues qu'elle parle (profil-langues). */
      langues: "Langues",
      /** @relecture Surya — sa présentation. */
      bio: "Présentation",
      /** Guide — l'envoi en priorité. */
      priorite: "Lui envoyer ma demande en priorité",
      /** @relecture Surya — retour à la demande. */
      retourDemande: "Retour à ma demande",
    },

    priorite: {
      /** Guide — le message explicatif. */
      message:
        "Votre demande sera envoyée en priorité à {prenom}. Elle restera également visible des autres professionnelles de votre zone jusqu'à confirmation.",
      /** @relecture Surya — choisir une demande existante. */
      choisir: "Choisissez l'une de vos demandes ouvertes",
      /** @relecture Surya — envoyer cette demande. */
      envoyer: "Lui envoyer cette demande",
      /** @relecture Surya — aucune demande à envoyer. */
      aucune: "Vous n'avez pas de demande ouverte à lui envoyer.",
      /** @relecture Surya — publier une nouvelle demande pour elle. */
      nouvelle: "Ou publiez une nouvelle demande pour elle",
      /** @relecture Surya — la note du formulaire publié depuis son profil. */
      note: "Cette demande sera envoyée en priorité à {prenom}.",
      /** @relecture Surya — après l'envoi. */
      envoyee: "Votre demande a été envoyée en priorité à {prenom}.",
      /** @relecture Surya — envoi impossible. */
      erreur: "Cette demande ne peut plus être envoyée en priorité.",
    },

    republication: {
      /** @relecture Surya — bouton (D-70). */
      bouton: "Republier ma demande",
      /** @relecture Surya — titre de la confirmation. */
      titre: "Republier cette demande",
      /** @relecture Surya — conséquence de la republication. */
      description:
        "Les professionnelles qui ont déjà répondu seront prévenues que leur disponibilité n'a pas été retenue. Votre demande sera de nouveau proposée aux autres professionnelles de votre zone.",
      /** @relecture Surya — réponse qui republie (vert, D-24). */
      oui: "Oui, republier",
      /** @relecture Surya — réponse qui garde les réponses (rouge, D-24). */
      non: "Non, garder les réponses",
      /** @relecture Surya — après la republication. */
      faite: "Votre demande est republiée. Les réponses précédentes ont été déclinées.",
    },

    reservationsFamille: {
      /** @relecture Surya — titre. */
      titre: "Mes réservations",
      /** @relecture Surya — introduction. */
      intro: "Vos gardes confirmées, et les professionnelles que vous avez déjà réservées.",
      /** @relecture Surya — aucune réservation. */
      vide: "Vous n'avez pas encore de réservation.",
      /** @relecture Surya — gardes à venir. */
      aVenir: "À venir",
      /** @relecture Surya — gardes passées. */
      passees: "Passées",
      /** @relecture Surya — lien vers le récapitulatif. */
      voir: "Voir le récapitulatif",
      /** @relecture Surya — recontacter une professionnelle déjà réservée. */
      recontacter: "Lui envoyer une nouvelle demande en priorité",
      /** @relecture Surya — après la réservation. */
      confirmee: "Votre garde est confirmée. {prenom} a reçu votre adresse.",
      /** @relecture Surya — retour à la liste. */
      retour: "Retour à mes réservations",
    },

    gardes: {
      /** @relecture Surya — titre. */
      titre: "Mes gardes",
      /** @relecture Surya — introduction. */
      intro: "Vos gardes. L'adresse de la famille figure sur chaque garde confirmée, jusqu'à la fin de la nuit.",
      /** @relecture Surya — aucune garde. */
      vide: "Vous n'avez pas encore de garde confirmée.",
      /** @relecture Surya — gardes à venir. */
      aVenir: "À venir",
      /** @relecture Surya — gardes passées. */
      passees: "Passées",
      /** @relecture Surya — lien vers une garde. */
      voir: "Voir la garde",
      /** @relecture Surya — la famille. */
      famille: "La famille",
      /** @relecture Surya — son nom. */
      nom: "Nom",
      /** @relecture Surya — l'adresse. */
      adresse: "Adresse",
      /** @relecture Surya — boîte. */
      boite: "boîte {boite}",
      /** @relecture Surya — les précisions d'accès de la famille, sous l'adresse (JAM-652). */
      precisions: "Pour trouver le domicile",
      /** @relecture Surya — téléphone absent. */
      nonRenseigne: "Non renseigné",
      /** @relecture Surya — retour à la liste. */
      retour: "Retour à mes gardes",
    },
  },
});
