import { catalogue } from "./locale";

/**
 * The gift card (JAM-961): the public page `/carte-cadeau` where a visitor
 * buys a plan for someone, the page Stripe returns to, and the Checkout's
 * product line. The e-mail to the recipient is in `./emails.ts`, the
 * founders' list in `./admin.ts`. Every entry is ours, proposed by the
 * builder, and waits for Surya. `{name}` slots are filled with `fill()`.
 */
export const carteCadeau = catalogue({
  fr: {
    meta: {
      /** @relecture Surya — titre de l'onglet et du partage. */
      title: "Carte cadeau Berceo",
      /** @relecture Surya — description pour les moteurs de recherche. */
      description: "Offrez une formule Berceo : un code à usage unique, envoyé par e-mail à la personne de votre choix.",
    },
    /** @relecture Surya — titre de la page. */
    title: "Carte cadeau",
    /** @relecture Surya — introduction de la page. */
    intro:
      "Offrez à une famille une formule Berceo, pour une nuit de repos ou pour des mois de sérénité. Elle reçoit un code par e-mail, à saisir lors du paiement de la formule.",
    formule: {
      /** @relecture Surya — titre du choix de la formule. */
      titre: "Choisissez la formule offerte",
      /** @relecture Surya — le prix d'une formule dont la carte est vendue moins cher que sa valeur. */
      prixReduit: "{prix} au lieu de {valeur}",
      /** @relecture Surya — l'étiquette du bouton radio d'une formule : nom, durée, prix. */
      etiquette: "{nom}, {duree}",
      /** @relecture Surya — ce que permet une formule, sous son nom : la formule Une nuit, reprise de /tarifs. */
      ligneNuit:
        "Un paiement unique, sans renouvellement. Elle donne le même accès qu'un abonnement, pour une réservation.",
      /** @relecture Surya — ce que permet un abonnement, sous son nom, repris de /tarifs. */
      ligneAbonnement:
        "Accès aux profils complets des professionnelles et à leur contact, avec autant de demandes que nécessaire, pendant {duree}.",
      /** @relecture Surya — la garde n'est pas comprise dans la carte. */
      garde: "La garde elle-même se règle à la professionnelle.",
      /** @relecture Surya — le lien vers /tarifs. */
      comparer: "Comparer les formules",
    },
    champs: {
      /** @relecture Surya — vos coordonnées et celles de la personne qui reçoit la carte. */
      titre: "Pour qui, et de la part de qui ?",
      nom: "Votre nom",
      email: "Adresse e-mail de la personne qui reçoit la carte",
      emailAide: "Elle reçoit le code à cette adresse, juste après votre paiement.",
      message: "Votre message (facultatif)",
      messageAide: "300 caractères au plus.",
    },
    /** @relecture Surya — le bouton qui ouvre la page de paiement de Stripe. */
    payer: "Payer {prix}",
    /** @relecture Surya — le bouton pendant que la page de paiement s'ouvre. */
    payerEnCours: "Ouverture du paiement en cours",
    /** @relecture Surya — rappel de la validité, sous le bouton. */
    validite: "La carte est valable {mois} mois à partir de l'achat. Le code ne sert qu'une fois, pour la formule offerte.",
    /** @relecture Surya — les erreurs du formulaire. */
    erreurs: {
      formule: "Choisissez la formule à offrir.",
      nom: "Saisissez votre nom, de 1 à 80 caractères.",
      email: "Saisissez une adresse e-mail valide pour la personne qui reçoit la carte.",
      message: "Votre message est trop long : 300 caractères au plus.",
      generique: "Le paiement n'a pas pu s'ouvrir. Réessayez dans un instant.",
    },
    /** @relecture Surya — la ligne de la carte sur la page de paiement de Stripe. */
    produit: "Carte cadeau Berceo : {formule}",
    retour: {
      /** @relecture Surya — la page où Stripe renvoie l'acheteur après le paiement. */
      title: "Merci pour votre carte cadeau",
      texte:
        "Votre paiement est reçu. Le code part par e-mail à la personne que vous avez choisie, dans quelques instants.",
      /** @relecture Surya — la phrase quand l'adresse du destinataire est connue. */
      texteAdresse: "Votre paiement est reçu. Le code part par e-mail à {email}, dans quelques instants.",
      /** @relecture Surya — la formule et le montant payés, lus chez Stripe. */
      formuleMontant: "Formule offerte : {formule}. Montant payé : {montant}.",
      /** @relecture Surya — la formule seule, quand le montant n'est pas lu. */
      formuleSeule: "Formule offerte : {formule}.",
      /** @relecture Surya — le montant seul, quand la formule n'est pas lue. */
      montantSeul: "Montant payé : {montant}.",
      /** @relecture Surya — que faire si l'e-mail n'arrive pas. */
      emailAbsent: "Le code n'est pas arrivé ? Vérifiez les courriers indésirables, puis ",
      /** @relecture Surya — le lien vers la page Contact. */
      emailAbsentLien: "contactez-nous",
      /** @relecture Surya — le lien de retour. */
      retourCarte: "Offrir une autre carte",
    },
  },
});
