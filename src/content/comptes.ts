import { catalogue } from "./locale";

/**
 * Accounts: sign-up, sign-in, the password reset, e-mail verification and the
 * three spaces. Surya's guide, "Les comptes", gives the entries without a tag
 * verbatim; an entry tagged `@relecture` is ours, written in the guide's rules
 * (vouvoiement, no exclamation mark, no em dash, no ellipsis), and waits for
 * Surya. `{prenom}` is filled with `fill()` from ./locale.
 */
export const comptes = catalogue({
  fr: {
    meta: {
      inscriptionFamille: {
        /** @relecture Surya — titre de page, avec « aide » et « nourrisson ». */
        title: "Trouver une aide de nuit pour votre nourrisson | Berceo",
        /** @relecture Surya — description de page. */
        description:
          "Créez votre compte famille en trois minutes et accédez aux profils des professionnelles de santé disponibles pour des gardes de nuit à domicile.",
      },
      inscriptionProfessionnelle: {
        /** @relecture Surya — titre de page, mot-clé du guide « proposer gardes de nuit nourrisson ». */
        title: "Inscription professionnelle : proposer des gardes de nuit",
        /** @relecture Surya — description de page. */
        description:
          "Sage-femme, infirmière ou puéricultrice : créez votre compte Berceo et proposez des gardes de nuit à domicile auprès des familles et de leur nourrisson.",
      },
      /** @relecture Surya — titre de page. */
      connexion: "Connexion",
      /** @relecture Surya — titre de page. */
      motDePasseOublie: "Mot de passe oublié",
      /** @relecture Surya — titre de page. */
      nouveauMotDePasse: "Nouveau mot de passe",
      /** @relecture Surya — titre de page. */
      verification: "Vérifiez votre boîte e-mail",
      /** @relecture Surya — titre de page (comptes-2fa). */
      code: "Code de connexion",
      /** @relecture Surya — titre de page. */
      espace: "Mon espace",
    },

    champs: {
      prenom: "Prénom",
      nom: "Nom",
      email: "Adresse e-mail",
      telephone: "Numéro de téléphone",
      motDePasse: "Mot de passe",
      confirmation: "Confirmer le mot de passe",
      /** @relecture Surya — libellé du champ sur la page du nouveau mot de passe. */
      nouveauMotDePasse: "Nouveau mot de passe",
    },

    aides: {
      email:
        "Utilisé uniquement pour vous envoyer les confirmations et notifications importantes. Jamais de spam.",
      /**
       * @relecture Surya — la phrase du guide sans « Votre numéro sera vérifié par SMS » :
       * le numéro n'est pas vérifié en V1 (D-27).
       */
      telephone:
        "L'équipe Berceo l'utilise pour vous joindre au sujet de votre dossier et de vos gardes. Il n'est jamais partagé avec des tiers.",
      /** @relecture Surya — à quoi sert le téléphone de la famille. */
      telephoneFamille:
        "La professionnelle que vous réservez le reçoit pour vous joindre la nuit de la garde. Il n'est jamais partagé avec des tiers.",
      /** @relecture Surya — règle du mot de passe, sous le champ. */
      motDePasse: "Huit caractères au minimum.",
    },

    /** The button beside a password field that shows or hides the typed text (JAM-583). */
    motDePasseVisible: {
      /** @relecture Surya — texte du bouton, mot de passe masqué. */
      afficher: "Afficher",
      /** @relecture Surya — texte du bouton, mot de passe visible. */
      masquer: "Masquer",
      /** @relecture Surya — nom du bouton lu par un lecteur d'écran. */
      afficherLibelle: "Afficher le mot de passe",
      /** @relecture Surya — nom du bouton lu par un lecteur d'écran. */
      masquerLibelle: "Masquer le mot de passe",
      /** @relecture Surya — nom du bouton du second champ du formulaire d'inscription. */
      afficherConfirmationLibelle: "Afficher la confirmation du mot de passe",
      /** @relecture Surya — nom du bouton du second champ du formulaire d'inscription. */
      masquerConfirmationLibelle: "Masquer la confirmation du mot de passe",
    },

    inscription: {
      /** La phrase du guide, écrite pour la famille : la nuit de repos est la sienne. */
      message:
        "L'inscription prend trois minutes. Votre première nuit de repos est plus proche que vous ne le pensez.",
      famille: {
        /** @relecture Surya — H1 de la page d'inscription famille. */
        title: "Trouvez une aide la nuit pour votre nourrisson",
        accroche:
          "Accédez aux profils des professionnelles de santé disponibles pour des gardes de nuit à domicile.",
        /** @relecture Surya — la phrase du guide SEO sur la vérification des profils. */
        verification: "Chaque profil est vérifié par notre équipe avant d'être visible sur la plateforme.",
        /** The page while families are closed (`families-open` off, JAM-709). */
        fermee: {
          /** @relecture Alix — titre de la page quand les inscriptions des familles sont fermées. */
          title: "Les inscriptions des familles ouvrent bientôt",
          /** @relecture Alix — texte de la page quand les inscriptions des familles sont fermées. */
          texte:
            "Berceo accueille d'abord les professionnelles de santé. Les familles pourront créer leur compte très prochainement.",
          /** @relecture Alix — lien vers l'inscription professionnelle. */
          lien: "Vous êtes une professionnelle ? Créez votre compte",
        },
      },
      professionnelle: {
        /**
         * @relecture Surya — première ligne de l'inscription professionnelle. Le délai
         * de vérification est celui de la FAQ et de « Comment ça marche ».
         */
        message:
          "L'inscription prend trois minutes. L'équipe Berceo vérifie votre dossier dans les 24 heures ouvrables.",
        /** Le titre de l'étape 1 du guide. */
        title: "Créez votre compte",
        /** @relecture Surya — repère de progression avant l'onboarding (D-21). */
        etape: "Étape 1 sur 4",
        /** @relecture Surya — accroche de l'inscription professionnelle. */
        accroche:
          "Rejoignez les professionnelles de santé qui veillent sur les nuits des jeunes familles. Vous compléterez votre profil juste après.",
        /** @relecture Surya — les frais d'inscription, dits avant la création du compte. */
        frais:
          "Après la validation de votre profil, des frais d'inscription uniques de 14,90 € vous ouvrent les demandes.",
        /** @relecture Alix — note pendant que les familles sont fermées (`families-open` off, JAM-709). */
        famillesBientot:
          "Les familles rejoindront Berceo très bientôt. Créez dès maintenant votre compte et complétez votre profil.",
      },
      /** @relecture Surya — case de consentement, découpée autour des deux liens. */
      consentement: {
        avant: "J'accepte les ",
        cgu: "conditions générales",
        entre: " et la ",
        confidentialite: "politique de confidentialité",
        apres: " de Berceo.",
      },
      bouton: "Créer mon compte",
      /** @relecture Surya — état du bouton pendant l'envoi. */
      enCours: "Création de votre compte",
      succes:
        "Votre compte est créé. Vérifiez votre boîte e-mail pour activer votre accès.",
      /** @relecture Surya — lien vers la connexion sous le formulaire. */
      dejaInscrit: "Vous avez déjà un compte ?",
      /** @relecture Surya — lien vers la connexion. */
      seConnecter: "Se connecter",
    },

    connexion: {
      /** @relecture Surya — titre du formulaire de connexion. */
      title: "Connexion",
      /** @relecture Surya — bouton du formulaire de connexion. */
      bouton: "Se connecter",
      /** @relecture Surya — état du bouton pendant l'envoi. */
      enCours: "Connexion en cours",
      /** @relecture Surya — ligne au-dessus du formulaire quand une page demande de se connecter. */
      connexionRequise: "Connectez-vous pour accéder à votre espace",
      oublie: "Mot de passe oublié ?",
      /** @relecture Surya — invitation à s'inscrire sous le formulaire. */
      pasDeCompte: "Pas encore de compte ?",
      /** @relecture Surya — bouton pour renvoyer le lien de vérification. */
      renvoyer: "Renvoyer le lien",
      /** @relecture Surya — confirmation neutre après le renvoi du lien. */
      renvoye:
        "Si votre adresse doit encore être confirmée, un nouveau lien vous attend dans votre boîte e-mail.",
      /** @relecture Surya — message quand le lien de vérification a déjà servi. */
      dejaVerifie:
        "Votre adresse e-mail est confirmée. Connectez-vous pour accéder à votre espace.",
      /** @relecture Surya — message après le changement du mot de passe. */
      motDePasseChange:
        "Votre mot de passe est modifié. Connectez-vous avec le nouveau.",
    },

    motDePasseOublie: {
      /** @relecture Surya — titre de la page. */
      title: "Mot de passe oublié",
      instruction:
        "Saisissez votre adresse e-mail. Nous vous enverrons un lien pour choisir un nouveau mot de passe.",
      /** @relecture Surya — bouton d'envoi. */
      bouton: "Recevoir le lien",
      /** @relecture Surya — état du bouton pendant l'envoi. */
      enCours: "Envoi en cours",
      confirmation:
        "Si un compte existe avec cette adresse, vous recevrez un e-mail dans quelques minutes.",
      /** @relecture Surya — lien de retour. */
      retour: "Retour à la connexion",
    },

    nouveauMotDePasse: {
      /** @relecture Surya — titre de la page quand le lien n'est plus valide. */
      lienExpire: "Ce lien a expiré",
      /** @relecture Surya — titre de la page quand l'adresse n'a pas de jeton. */
      lienIncomplet: "Ce lien est incomplet",
      /** @relecture Surya — ligne sous le titre quand l'adresse n'a pas de jeton. */
      lienIncompletTexte: "Ce lien est incomplet. Demandez-en un nouveau.",
      /** @relecture Surya — bouton pour demander un nouveau lien. */
      nouveauLien: "Recevoir un nouveau lien",
      /** @relecture Surya — titre de la page. */
      title: "Choisissez un nouveau mot de passe",
      /** @relecture Surya — bouton d'enregistrement. */
      bouton: "Enregistrer le mot de passe",
      /** @relecture Surya — état du bouton pendant l'envoi. */
      enCours: "Enregistrement en cours",
    },

    /** The code a professional or a founder types after her password (comptes-2fa). */
    code: {
      /** @relecture Surya — titre de la page du code. */
      title: "Saisissez votre code de connexion",
      /** @relecture Surya — l'adresse où le code est parti et sa durée de vie. */
      intro: "Nous avons envoyé un code à six chiffres à {email}. Il reste valable 10 minutes.",
      /** @relecture Surya — pourquoi le code est demandé, une seule fois par appareil. */
      pourquoi:
        "Cette étape protège votre espace. Elle ne vous sera plus demandée sur cet appareil pendant 30 jours.",
      /** @relecture Surya — libellé du champ. */
      champ: "Code reçu par e-mail",
      /** @relecture Surya — bouton de validation. */
      bouton: "Valider le code",
      /** @relecture Surya — état du bouton pendant la vérification. */
      enCours: "Vérification en cours",
      /** @relecture Surya — bouton pour recevoir un nouveau code. */
      renvoyer: "Renvoyer le code",
      /** @relecture Surya — bouton de déconnexion depuis la page du code. */
      deconnexion: "Se déconnecter",
      /** @relecture Surya — confirmation après le renvoi. */
      renvoye: "Un nouveau code vous attend dans votre boîte e-mail.",
      /** @relecture Surya — un code vient de partir, le suivant attend une minute. */
      attendre: "Un code vient de partir. Patientez une minute avant d'en demander un nouveau.",
      /** @relecture Surya — l'e-mail n'est pas parti. */
      envoiEchoue: "Nous n'avons pas pu envoyer le code. Demandez-en un nouveau dans quelques instants.",
      /** @relecture Surya — code faux. */
      incorrect: "Ce code est incorrect. Vérifiez les six chiffres et réessayez.",
      /** @relecture Surya — cinq essais faux. */
      epuise: "Ce code n'est plus valable après cinq essais. Demandez-en un nouveau.",
      /** @relecture Surya — code de plus de 10 minutes, ou déjà utilisé. */
      expire: "Ce code n'est plus valable. Demandez-en un nouveau.",
      /** @relecture Surya — champ vide ou autre chose que 6 chiffres. */
      invalide: "Saisissez les six chiffres du code reçu par e-mail.",
    },

    verification: {
      /** @relecture Surya — titre de la page après l'inscription. */
      title: "Vérifiez votre boîte e-mail",
      texte:
        "Votre compte est créé. Vérifiez votre boîte e-mail pour activer votre accès.",
      /** @relecture Surya — aide si l'e-mail n'arrive pas. */
      /** @relecture Surya — l'adresse à laquelle le lien est parti; l'adresse suit. */
      adresse: "Nous avons envoyé un lien à",
      /** @relecture Surya — lien vers la connexion. */
      connexion: "Aller à la connexion",
      /** @relecture Surya — délai de l'e-mail et durée du lien (une heure, réglage par défaut de Neon Auth). */
      delai: "L'e-mail arrive en général en quelques minutes ; le lien reste valable une heure.",
      /** @relecture Surya — lien vers le contact quand l'e-mail n'arrive pas. */
      contact: "Toujours rien après quelques minutes ? Écrivez-nous",
      aide: "Vous ne le trouvez pas ? Pensez à regarder dans vos courriers indésirables.",
      /** @relecture Surya — aide sans adresse nommée : se lit seule, renvoie le lien par le champ. */
      aideSansAdresse:
        "Vous ne trouvez pas l'e-mail ? Pensez à regarder dans vos courriers indésirables, ou saisissez votre adresse pour recevoir un nouveau lien.",
    },

    erreurs: {
      /** @relecture Surya — champ vide. */
      requis: "Ce champ est obligatoire.",
      /** @relecture Surya — adresse e-mail mal formée. */
      email: "Saisissez une adresse e-mail valide, par exemple nom@exemple.be.",
      /** @relecture Surya — numéro de téléphone mal formé. */
      telephone:
        "Saisissez un numéro de téléphone valide, par exemple 0470 12 34 56.",
      /** @relecture Surya — mot de passe trop court. */
      motDePasseCourt: "Le mot de passe doit contenir au moins huit caractères.",
      /** @relecture Surya — mot de passe trop long. */
      motDePasseLong: "Le mot de passe ne peut pas dépasser 128 caractères.",
      /** @relecture Surya — confirmation différente. */
      confirmation: "Les deux mots de passe ne correspondent pas.",
      /** @relecture Surya — case de consentement non cochée. */
      consentement:
        "Pour créer votre compte, acceptez les conditions générales et la politique de confidentialité.",
      /** @relecture Surya — aucune formule choisie à l'inscription famille. */
      formule: "Choisissez une formule pour créer votre compte.",
      identifiants:
        "L'adresse e-mail ou le mot de passe est incorrect. Vérifiez vos informations et réessayez.",
      /** @relecture Surya — connexion avec une adresse pas encore confirmée. */
      nonVerifie:
        "Votre adresse e-mail n'est pas encore confirmée. Ouvrez le lien que nous vous avons envoyé pour activer votre accès.",
      /** @relecture Surya — lien de vérification ou de réinitialisation expiré ou déjà utilisé. */
      lienInvalide: "Ce lien n'est plus valide. Demandez-en un nouveau.",
      /** @relecture Surya — inscription interrompue, compte sans espace (D-171). */
      inscriptionIncomplete:
        "Votre inscription n'a pas abouti. Créez à nouveau votre compte avec la même adresse e-mail.",
      /** @relecture Surya — inscription relancée pendant qu'une autre se termine (D-172). */
      inscriptionEnCours:
        "Votre inscription n'a pas pu être finalisée. Réessayez dans quelques minutes.",
      /** @relecture Surya — compte suspendu par l'équipe Berceo (back-office-admin, D-134). */
      suspendu: "Votre compte est suspendu. Vous ne pouvez pas vous connecter pour le moment.",
      /** @relecture Surya — compte suspendu par sa titulaire, à la page de connexion (JAM-651). */
      enPause: "Votre compte est suspendu. Connectez-vous pour le réactiver.",
      /** @relecture Surya — compte supprimé par sa titulaire, à la page de connexion (JAM-651). */
      supprime: "Votre compte est supprimé. Merci d'avoir fait confiance à Berceo.",
      /** @relecture Alix — connexion d'une famille pendant que les familles sont fermées (`families-open` off, JAM-709). */
      famillesFermees: "Les espaces famille ouvrent bientôt. Vous pourrez vous connecter dès leur ouverture.",
      /** @relecture Surya — erreur technique générique. */
      generique: "Une erreur est survenue. Réessayez dans quelques instants.",
    },

    /** The line above the buttons when « Continuer » or « Enregistrer » blocks (onboarding-retour-1). */
    blocage: {
      /** @relecture Surya — un seul champ bloque l'envoi. */
      un: "Un champ demande votre attention.",
      /** @relecture Surya — plusieurs champs bloquent l'envoi. */
      plusieurs: "{n} champs demandent votre attention.",
    },

    /** The page a sign-in lands on while the account's own pause stands (JAM-651). */
    pause: {
      /** @relecture Surya — titre de la page de réactivation. */
      title: "Votre compte est suspendu",
      /** @relecture Surya — texte de la page de réactivation. */
      texte: "Vous avez suspendu votre compte. Réactivez-le pour retrouver votre espace.",
      /** @relecture Surya — bouton de réactivation. */
      reactiver: "Réactiver mon compte",
      /** @relecture Surya — bouton pour partir sans réactiver. */
      deconnecter: "Se déconnecter",
      /** @relecture Surya — la réactivation a échoué. */
      erreur: "Votre compte n'a pas pu être réactivé. Réessayez dans quelques instants.",
    },

    /** The block « Mon compte » at the bottom of the profile page, in both spaces (JAM-651). */
    monCompte: {
      /** @relecture Surya — titre du bloc. */
      titre: "Mon compte",
      /** @relecture Surya — introduction du bloc. */
      intro: "Vous pouvez télécharger vos données, suspendre votre compte ou le supprimer.",
      /** @relecture Surya — lien de téléchargement des données. */
      telecharger: "Télécharger mes données",
      /** @relecture Surya — phrase sous le lien de téléchargement. */
      telechargerAide: "Un fichier avec les informations que Berceo garde sur votre compte.",
      /** @relecture Surya — bouton de suspension. */
      suspendre: "Suspendre mon compte",
      /** @relecture Surya — bouton de suppression. */
      supprimer: "Supprimer mon compte",
      confirmation: {
        /** @relecture Surya — titre de la confirmation de suspension. */
        suspendreTitre: "Souhaitez-vous vraiment suspendre votre compte ?",
        /** @relecture Surya — effets de la suspension pour une famille. */
        suspendreFamille:
          "Vos demandes ouvertes seront annulées et les professionnelles ne vous verront plus. Votre abonnement prendra fin à la fin de la période payée. Vous pourrez réactiver votre compte à votre prochaine connexion.",
        /** @relecture Surya — effets de la suspension pour une professionnelle. */
        suspendreProfessionnelle:
          "Votre profil ne sera plus visible et vos réponses en attente seront retirées. Vous pourrez réactiver votre compte à votre prochaine connexion.",
        /** @relecture Surya — confirmer la suspension. */
        suspendreOui: "Oui, suspendre mon compte",
        /** @relecture Surya — titre de la confirmation de suppression. */
        supprimerTitre: "Souhaitez-vous vraiment supprimer votre compte ?",
        /** @relecture Surya — effets de la suppression pour une famille. */
        supprimerFamille:
          "Vos informations seront effacées et vos demandes ouvertes annulées. Votre abonnement prendra fin à la fin de la période payée. La suppression est définitive.",
        /** @relecture Surya — effets de la suppression pour une professionnelle. */
        supprimerProfessionnelle:
          "Vos informations et vos documents seront effacés et vos réponses en attente retirées. Les frais d'inscription ne sont pas remboursés. La suppression est définitive.",
        /** @relecture Surya — champ du nom de famille. */
        nom: "Pour confirmer, tapez votre nom de famille : {nom}",
        /** @relecture Surya — confirmer la suppression. */
        supprimerOui: "Oui, supprimer mon compte",
        /** @relecture Surya — garder le compte. */
        non: "Non, garder mon compte",
      },
      erreurs: {
        /** @relecture Surya — une garde à venir bloque l'acte. */
        gardesAVenir:
          "Vous avez une garde à venir. Annulez d'abord vos gardes, puis réessayez.",
        /** @relecture Surya — Stripe a refusé de mettre fin à l'abonnement. */
        abonnement:
          "Votre abonnement n'a pas pu être arrêté. Votre compte n'a pas changé. Réessayez dans quelques instants.",
        /** @relecture Surya — nom de famille différent. */
        nomDifferent: "Le nom de famille ne correspond pas à celui de votre compte.",
        /** @relecture Surya — erreur technique générique. */
        generique: "Une erreur est survenue. Réessayez dans quelques instants.",
      },
    },

    espaces: {
      /** @relecture Surya — salutation en tête de chaque espace. */
      salutation: "Bonjour {prenom}",
      /** @relecture Surya — entrée de navigation de l'espace. */
      navAccueil: "Mon espace",
      /** @relecture Surya — entrée de navigation vers le profil de la famille. */
      navProfil: "Mon profil",
      /** @relecture Surya — entrée de navigation vers les demandes de la famille. */
      navDemandesFamille: "Mes demandes",
      /** @relecture Surya — entrée de navigation vers les demandes de la zone de la professionnelle. */
      navDemandesProfessionnelle: "Demandes",
      /** @relecture Surya — entrée de navigation vers les réservations de la famille. */
      navReservations: "Mes réservations",
      /** @relecture Surya — entrée de navigation vers les gardes de la professionnelle. */
      navGardes: "Mes gardes",
      /** @relecture Surya — entrée de navigation vers le calendrier de la professionnelle ; le titre du guide. */
      navDisponibilites: "Mes disponibilités",
      professionnelle: {
        enAttente:
          "Votre dossier est en cours de vérification. Nous le vérifions dans les 24 heures ouvrables et vous écrivons dès que votre profil est activé.",
      },
      admin: {
        title: "Vue d'ensemble",
      },
    },
  },
});
