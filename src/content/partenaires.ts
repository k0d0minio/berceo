import { catalogue } from "./locale";

/**
 * `/nos-partenaires` (JAM-628): the place of the partners' advertisements and
 * a short form for a brand that wants to work with Berceo. The message goes
 * to the address of `CONTACT_EMAIL`, like the contact form. Neither the deck
 * nor the guide has these words: each is ours, written in the guide's rules,
 * and waits for Surya.
 */
export const partenaires = catalogue({
  fr: {
    meta: {
      /** @relecture Surya — titre de la page des partenaires. */
      title: "Nos partenaires | Marques qui travaillent avec Berceo",
      /** @relecture Surya — description de la page des partenaires. */
      description:
        "Votre marque accompagne les jeunes parents ? Présentez-la à Berceo, la garde de nuit à domicile en Belgique, avec ce formulaire. Nous vous répondons par e-mail.",
    },
    /** @relecture Surya — titre de la page des partenaires. */
    title: "Nos partenaires",
    /** @relecture Surya — introduction de la page des partenaires. */
    intro:
      "Berceo travaille avec des marques qui prennent soin des jeunes parents et de leur bébé.",
    annonces: {
      /** @relecture Surya — titre de la section des partenaires. */
      titre: "Ils accompagnent Berceo",
      /** @relecture Surya — texte de la section tant qu'aucun partenaire n'est présenté. */
      vide: "Nos premiers partenaires seront bientôt présentés ici.",
    },
    formulaire: {
      /** @relecture Surya — titre du formulaire des marques. */
      titre: "Devenir partenaire",
      /** @relecture Surya — introduction du formulaire des marques. */
      intro:
        "Votre marque souhaite travailler avec Berceo ? Présentez-la en quelques lignes. L'équipe vous répond par e-mail.",
    },
    champs: {
      /** @relecture Surya — champ du formulaire des marques. */
      nom: "Votre nom",
      /** @relecture Surya — champ du formulaire des marques. */
      marque: "Votre marque",
      /** @relecture Surya — champ du formulaire des marques. */
      email: "Votre adresse e-mail",
      /** @relecture Surya — champ du formulaire des marques. */
      message: "Votre proposition",
      /** @relecture Surya — aide sous le champ du message. */
      messageAide: "2 000 caractères au maximum.",
    },
    /** @relecture Surya — bouton d'envoi du formulaire des marques. */
    bouton: "Envoyer la proposition",
    /** @relecture Surya — bouton pendant l'envoi. */
    enCours: "Envoi en cours",
    /** @relecture Surya — confirmation après l'envoi. */
    confirmation:
      "Votre proposition est envoyée. Nous vous répondons par e-mail dès que possible.",
    erreurs: {
      /** @relecture Surya — champ vide. */
      nom: "Indiquez votre nom.",
      /** @relecture Surya — marque vide ou trop longue. */
      marque: "Indiquez le nom de votre marque, en 120 caractères au maximum.",
      /** @relecture Surya — adresse vide ou mal formée. */
      email: "Indiquez une adresse e-mail valide.",
      /** @relecture Surya — message vide. */
      message: "Écrivez votre proposition.",
      /** @relecture Surya — message trop long. */
      messageLong: "Votre proposition dépasse 2 000 caractères.",
      /** @relecture Surya — l'envoi a échoué. */
      envoi: "Votre proposition n'a pas pu être envoyée. Réessayez dans quelques minutes.",
      /** @relecture Surya — trop de messages envoyés en une heure (JAM-341). */
      limite: "Vous avez déjà envoyé plusieurs messages. Réessayez dans une heure.",
    },
    /** The e-mail the team receives. It is not client-facing. */
    courriel: {
      objet: "Proposition de partenariat : {marque}",
      de: "De : {nom}, {marque} ({email})",
    },
  },
});
