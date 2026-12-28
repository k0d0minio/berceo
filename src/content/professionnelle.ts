import { catalogue } from "./locale";

/**
 * The professional's onboarding (steps 2 to 4 of D-21) and her file once
 * submitted. Surya's guide, "Les comptes" and "Le profil professionnel", gives
 * the entries without a tag verbatim: the step titles, the field labels, the
 * 500-character rule and the message after submission. An entry tagged
 * `@relecture` is ours, written in the guide's rules (vouvoiement, no
 * exclamation mark, no em dash, no ellipsis, professions in lower case in
 * running text), and waits for Surya. `{name}` slots are filled with `fill()`.
 */
export const professionnelle = catalogue({
  fr: {
    meta: {
      /** @relecture Surya — titre de page de l'inscription en quatre étapes. */
      inscription: "Mon inscription",
      /** @relecture Surya — titre de page du dossier après envoi. */
      dossier: "Mon dossier",
    },

    /** Les titres du dossier une fois envoyé ; ceux de l'inscription restent dans `etapes`. */
    dossier: {
      titres: {
        /** @relecture Surya — titre du formulaire de profil sur la page du dossier. */
        profil: "Mon profil",
        /** @relecture Surya — titre des justificatifs sur la page du dossier. */
        justificatifs: "Mes justificatifs",
      },
    },

    etapes: {
      titres: {
        compte: "Créez votre compte",
        profil: "Complétez votre profil",
        justificatifs: "Déposez vos justificatifs",
        declarations: "Validez vos déclarations",
      },
      /** @relecture Surya — repère de progression, comme à l'étape 1. */
      position: "Étape {n} sur 4",
      /** @relecture Surya — étape déjà franchie. */
      faite: "Terminée",
      /** @relecture Surya — nom de la barre de progression pour les lecteurs d'écran. */
      progression: "Progression de votre inscription",
    },

    champs: {
      /** @relecture Surya — le mot qui suit le libellé d'un champ facultatif, entre parenthèses. */
      facultatif: "facultatif",
      profession: "Ma profession",
      /** @relecture Surya — le statut de l'étape 4 (answers-2026-12-18). */
      statut: "Mon statut",
      /** @relecture Surya — pourquoi Berceo demande le statut, sous « Mon statut ». */
      statutAide: "Berceo vous le demande pour vérifier que vous pouvez exercer. Vous le retrouvez dans Mon dossier.",
      /** Le mot des fondatrices (retour 1, onboarding-retour-1). */
      formations: "Formations complémentaires",
      /** @relecture Surya — les langues qu'elle parle, à cocher (profil-langues). */
      langues: "Les langues que je parle",
      zone: "Ma zone d'intervention",
      /** @relecture Surya — le rayon autour de ses communes (profil-zone-rayon-saisie). */
      rayon: "Jusqu'où vous déplacez-vous autour de vos communes ?",
      tarif: "Mon tarif de nuit",
      /** Le mot du ticket (retour 1, profil-tarifs). */
      tarifHeure: "Mon tarif par heure supplémentaire",
      bio: "Quelques mots sur moi",
      /** @relecture Surya — le guide ne nomme pas le champ de la photo. */
      photo: "Ma photo",
      /** @relecture Surya — le numéro INAMI, à l'étape 3, facultatif (onboarding-retour-1). */
      inami: "Mon numéro INAMI (facultatif)",
    },

    aides: {
      /** @relecture Surya — les formations sont facultatives, en texte libre. */
      formations: "Citez les formations que vous avez suivies, avec vos mots.",
      /** @relecture Surya — compteur sous le champ. */
      formationsRestant: "{n} caractères restants",
      /** @relecture Surya — la recherche de communes (D-11), au pluriel : elle peut en choisir plusieurs (retour 2, JAM-301). */
      zone: "Tapez le nom ou le code postal de vos communes, puis choisissez-les dans la liste. Vous pouvez en ajouter plusieurs.",
      /** @relecture Surya — la distance à vol d'oiseau, entre les centres des communes (profil-zone-rayon-saisie). */
      rayon: "La distance se mesure à vol d'oiseau, du centre de chaque commune.",
      /** @relecture Surya — un plancher sans plafond, sans tarif suggéré (profil-tarifs). */
      tarif: "Un montant entier à partir de 130 € pour une nuit de 11 heures.",
      /** @relecture Surya — le tarif de chaque heure au-delà de la nuit (profil-tarifs). */
      tarifHeure: "Un montant entier en euros pour chaque heure au-delà des 11 heures de la nuit.",
      /** Le guide : « Inviter la professionnelle à écrire en première personne ». @relecture Surya — la formulation. */
      bio: "Présentez-vous en quelques phrases, à la première personne.",
      /** @relecture Surya — compteur sous le champ. */
      bioRestant: "{n} caractères restants",
      /** @relecture Surya — formats de la photo. */
      photo: "Une photo de vous, au format JPEG, PNG ou WebP, de cinq Mo au plus.",
      /** @relecture Surya — formats des justificatifs. */
      documents: "PDF, JPEG, PNG ou WebP, 10 Mo au plus par fichier, trois fichiers au plus.",
      /** @relecture Surya — le numéro INAMI n'est pas montré aux familles. */
      inami: "Onze chiffres. Il reste entre vous et l'équipe Berceo.",
      /** @relecture Surya — une commune de la zone, retirable. */
      retirerCommune: "Retirer {commune}",
      /** @relecture Surya — aucune commune ne correspond à la recherche. */
      aucuneCommune: "Aucune commune ne correspond à votre recherche.",
      /** @relecture Surya — nom de la zone de recherche pour les lecteurs d'écran. */
      rechercheCommune: "Rechercher une commune",
    },

    /** Les professions du guide, en tête de choix. @relecture Surya — les deux années des étudiantes (D-7, onboarding-retour-1). */
    professions: {
      sage_femme: "Sage-femme",
      infirmiere_neonatologie: "Infirmière en néonatologie",
      puericultrice: "Puéricultrice",
      etudiante_sage_femme_3e: "Étudiante sage-femme, 3e année",
      etudiante_sage_femme_4e: "Étudiante sage-femme, 4e année",
    },

    /** Les quatre statuts des fondatrices (berceo-answers, point 9). @relecture Surya */
    statuts: {
      independante: "Indépendante",
      independante_complementaire: "Indépendante complémentaire",
      etudiante: "Étudiante",
      autre: "Autre",
    },

    /** @relecture Surya — les sept choix du rayon, dans l'ordre du formulaire (profil-zone-rayon-saisie). */
    rayons: {
      "0": "Uniquement mes communes",
      "10": "10 km",
      "20": "20 km",
      "30": "30 km",
      "40": "40 km",
      "50": "50 km",
      belgique: "Toute la Belgique",
    },

    justificatifs: {
      /** @relecture Surya — introduction de l'étape 3. */
      intro:
        "Nous vérifions chaque dossier à la main avant d'activer un profil. Vos justificatifs ne sont visibles que par l'équipe Berceo.",
      /** @relecture Surya — avant le choix d'une profession. */
      sansProfession: "Choisissez d'abord votre profession à l'étape précédente.",
      /** @relecture Surya — libellé de chaque justificatif, selon la profession. */
      documents: {
        sage_femme: "Mon diplôme de sage-femme",
        infirmiere_neonatologie: "Mon diplôme d'infirmière",
        puericultrice: "Mon diplôme ou certificat de puériculture",
        etudiante_sage_femme_3e: "Mon attestation d'inscription pour l'année en cours",
        etudiante_sage_femme_4e: "Mon attestation d'inscription pour l'année en cours",
      },
      /** @relecture Surya — boutons des fichiers. */
      ajouter: "Ajouter un fichier",
      remplacer: "Remplacer la photo",
      /** @relecture Surya — le texte alternatif de l'aperçu de la photo. */
      photoAlt: "Votre photo de profil",
      envoiEnCours: "Envoi en cours",
      voir: "Voir",
      retirer: "Retirer",
      /** La confirmation avant le retrait d'un fichier (JAM-343). */
      retrait: {
        /** @relecture Surya — titre de la confirmation. */
        titre: "Retirer ce fichier",
        /** @relecture Surya — ce que fait le retrait. Un dossier validé ne change pas d'état : le retrait y est refusé avant la réouverture. */
        description: "Le fichier « {fichier} » sera retiré de votre dossier.",
        /** @relecture Surya — réponse qui retire (rouge, JAM-300). */
        confirmer: "Oui, retirer ce fichier",
        /** @relecture Surya — réponse qui ne change rien (vert, JAM-300). */
        annuler: "Non, garder ce fichier",
      },
    },

    declarations: {
      /** @relecture Surya — introduction de l'étape 4. */
      intro: "Pour envoyer votre dossier, confirmez chacune des déclarations suivantes, puis lisez et acceptez la Charte des professionnelles Berceo. Après la validation de votre profil, des frais d'inscription uniques de 14,90 € vous ouvrent les demandes.",
      /**
       * Les déclarations, version `feedback-2026-10-23`. Les quatre premières
       * viennent du cahier des charges, accordées au féminin selon le guide
       * (« autorisée »). Le casier judiciaire, le changement de situation et la
       * case de la charte sont les phrases des fondatrices (retour 1,
       * onboarding-retour-1). @relecture Surya
       */
      textes: {
        documents_authentiques:
          "Je certifie que les informations et les documents transmis sont exacts, authentiques, complets et m'appartiennent.",
        autorisee_a_exercer:
          "Je déclare être légalement autorisée à exercer les activités proposées sur la plateforme.",
        fausse_declaration:
          "Je reconnais que toute fausse déclaration ou tout document falsifié entraînera la suppression immédiate de mon compte, sans remboursement, et pourra être signalé aux autorités compétentes.",
        verifications:
          "J'accepte que la plateforme procède à toute vérification qu'elle juge utile auprès des organismes compétents.",
        /** Le casier judiciaire, déclaré et non déposé (D-6), dans les mots des fondatrices. */
        casier_judiciaire:
          "Je déclare et certifie que mon extrait de casier judiciaire destiné aux activités avec des mineurs est vierge.",
        /** La phrase des fondatrices. */
        changement_de_situation:
          "Je m'engage à avertir directement Berceo de tout changement de ma situation qui m'empêcherait de travailler sur la plateforme.",
        /** La déclaration sur l'honneur du statut, la phrase des fondatrices (berceo-answers, point 9). */
        statut_honneur:
          "Je déclare exercer mon activité conformément à la législation applicable et être seule responsable du respect de mes obligations légales, fiscales et sociales.",
        /** La mise en relation, la phrase des fondatrices (berceo-answers, inscription, étape 3). */
        mise_en_relation:
          "Je reconnais que Berceo est une plateforme de mise en relation et que je reste seule responsable de l'exécution des gardes que j'accepte, dans le respect de mes compétences professionnelles et de la réglementation applicable.",
        /** La case de la charte, dans les mots des fondatrices (src/content/charte.ts). */
        charte:
          "J'ai lu et compris la Charte des professionnelles Berceo et je m'engage à la respecter.",
      },
      /**
       * Les phrases d'une version précédente qui ont changé depuis, pour lire
       * une acceptation dans les mots qu'elle a acceptés. Une phrase absente
       * ici se lit dans `textes`.
       */
      anciens: {
        "feedback-2026-10-23": {
          documents_authentiques:
            "Je certifie que les documents transmis sont authentiques, complets et m'appartiennent.",
        },
        "cdc-2026-08-02": {
          documents_authentiques:
            "Je certifie que les documents transmis sont authentiques, complets et m'appartiennent.",
          casier_judiciaire:
            "Je déclare que mon extrait de casier judiciaire destiné aux activités avec des mineurs est vierge.",
        },
      },
      /** @relecture Surya — bouton d'envoi du dossier. */
      envoyer: "Envoyer mon dossier",
      /** @relecture Surya — titre de la page où elle accepte les nouvelles déclarations. */
      nouvelles: "Vos déclarations ont changé",
      /** @relecture Surya — introduction de cette page. */
      nouvellesIntro:
        "Berceo a mis à jour les déclarations. Les autres pages de votre espace s'ouvrent dès que vous les avez confirmées : indiquez votre statut, confirmez chacune des déclarations suivantes, puis lisez et acceptez la charte. Votre profil reste tel qu'il est.",
      /** @relecture Surya — bandeau de la page d'une garde des prochaines 24 heures, tant qu'elle n'a pas accepté les nouvelles déclarations. */
      bandeauGarde:
        "Berceo a mis à jour ses déclarations. Vous gardez l'accès à cette garde ; confirmez vos déclarations pour retrouver le reste de votre espace.",
      /** @relecture Surya — bouton de cette page. */
      confirmer: "Confirmer mes déclarations",
      /** @relecture Surya — titre de la liste des déclarations sur la page du dossier. */
      acceptees: "Mes déclarations",
      /** @relecture Surya — date d'acceptation. */
      accepteeLe: "Acceptée le {date}",
    },

    boutons: {
      /** @relecture Surya — passer à l'étape suivante. */
      continuer: "Continuer",
      /** @relecture Surya — D-21, la progression est gardée entre deux visites. */
      plusTard: "Enregistrer et reprendre plus tard",
      /** @relecture Surya — enregistrer sur la page du dossier. */
      enregistrer: "Enregistrer",
      /** @relecture Surya — revenir à l'étape précédente. */
      retour: "Revenir à l'étape précédente",
      enCours: "Enregistrement en cours",
    },

    messages: {
      /** @relecture Surya — après « Enregistrer et reprendre plus tard ». */
      enregistre: "Vos réponses sont enregistrées. Vous les retrouverez à votre prochaine visite.",
      /** Le message du guide après l'envoi du dossier. */
      envoye:
        "Votre dossier est bien reçu. Nous le vérifierons dans les 24 heures ouvrables. Vous recevrez un e-mail dès que votre profil sera activé.",
      /** @relecture Surya — ligne affichée après la confirmation des nouvelles déclarations. */
      declarationsConfirmees: "Vos déclarations sont confirmées.",
      /** @relecture Surya — lien de l'espace vers le dossier. */
      modifierDossier: "Modifier mon dossier",
      /** Le bouton plein de l'accueil, vers les demandes de ses communes. */
      voirDemandes: "Voir les demandes",
      /** @relecture Surya — bloc en haut de l'espace : sa prochaine garde. */
      prochaineGarde: "Prochaine garde : {date} à {commune}.",
      /** @relecture Surya — lien du bloc vers la garde. */
      voirGarde: "Voir la garde",
      /** Le message du guide à la validation du profil. */
      valide:
        "Votre profil Berceo a été validé. Vous pouvez désormais accéder aux demandes de garde dans votre zone. Bienvenue dans le réseau.",
      /** @relecture Surya — dossier refusé, en lecture seule (D-53 ; pas d'adresse de contact, D-51). */
      refuse: "Votre dossier a été examiné et ne peut pas être activé. Il ne peut plus être modifié.",
      /** @relecture Surya — le motif sous le refus ou la demande de complément. */
      motif: "Motif : {motif}",
      /** @relecture Surya — complément demandé, dans l'espace. */
      complement:
        "Pour finaliser votre inscription, nous avons besoin d'un complément. Modifiez votre dossier, puis renvoyez-le.",
      /** @relecture Surya — dossier d'étudiante retenu par le réglage (D-7, D-52). */
      etudiantes:
        "Berceo n'accueille pas encore les étudiantes sages-femmes. Votre dossier est bien reçu et reste en attente jusqu'à ce que ce soit le cas. Vous n'avez rien à faire.",
    },

    /**
     * Les frais d'inscription (JAM-630) : le bloc de l'espace d'une professionnelle
     * validée qui ne les a pas encore payés. Le texte est celui de la cliente
     * (ticket JAM-630), sans le point d'exclamation, émojis gardés (réponse Q4,
     * Jamie, 2026-12-01).
     */
    frais: {
      /** @relecture Surya — titre du bloc. */
      titre: "Frais d'inscription",
      /** @relecture Surya — la ligne qui remplace « valide » tant que les frais ne sont pas payés. */
      valideAPayer:
        "Votre profil Berceo a été validé. Pour accéder aux demandes de garde dans votre zone, réglez vos frais d'inscription.",
      /** Le texte de la cliente (JAM-630), « ! » remplacé par un point. */
      texte: [
        "Rejoignez l'aventure Berceo dès ses débuts. 🌙",
        "Pour le lancement de notre plateforme, nous proposons aux premières professionnelles qui nous rejoignent un tarif d'inscription préférentiel de 14,90\u00a0€.",
        "Berceo est né d'une conviction : aucun parent ne devrait avoir à tout porter seul.",
        "Nous voulons créer un véritable réseau de confiance qui permette aux familles de trouver le bon relais, au bon moment. Que ce soit à la naissance, durant les premiers mois ou tout au long des premières années de leur enfant, nous souhaitons leur offrir la possibilité d'être accompagnées, soutenues et de pouvoir souffler quand elles en ressentent le besoin.",
        "Mais Berceo, c'est aussi une aventure que nous construisons avec vous, les professionnelles. Nous voulons mettre en lumière vos compétences, valoriser vos métiers, faciliter vos rencontres avec les familles et vous permettre de développer votre activité.",
        "En nous rejoignant dès le lancement, vous ne faites pas simplement le choix de vous inscrire sur une plateforme : vous prenez part à un projet en construction, vous contribuez à faire grandir une communauté et à faire évoluer la manière dont les familles peuvent être accompagnées.",
        "Ces 14,90\u00a0€ représentent notre tarif préférentiel de lancement, une façon de remercier celles qui choisissent de nous faire confiance dès le début de cette aventure.",
        "Merci de contribuer, avec nous, à faire grandir Berceo. 🤍",
      ],
      /** @relecture Surya — le montant, à côté du bouton. */
      montant: "14,90\u00a0€, paiement unique",
      /**
       * @relecture Ligne d'attente : les conditions générales des professionnelles
       * mises à jour ne sont pas encore disponibles (JAM-630). À remplacer par le
       * lien vers le texte réel.
       */
      conditions: "[Conditions générales des professionnelles mises à jour : texte à venir]",
      /** @relecture Surya — le bouton qui ouvre Stripe Checkout. */
      bouton: "Payer les frais d'inscription",
      /** @relecture Surya — les retours du paiement. */
      retours: {
        payee: "Merci. Vos frais d'inscription sont réglés. Vous pouvez désormais accéder aux demandes de garde dans votre zone.",
        enCours: "Votre paiement est en cours de confirmation. Actualisez la page dans quelques instants.",
        abandonne: "Le paiement n'a pas abouti. Vous pouvez réessayer quand vous le souhaitez.",
        erreur: "La page de paiement n'a pas pu s'ouvrir. Réessayez dans quelques instants.",
      },
      /** @relecture Surya — le lien qui relit le paiement en cours. */
      actualiser: "Actualiser",
    },

    /** Répondre à une demande de complément (D-50). */
    renvoi: {
      /** @relecture Surya — en tête de la page du dossier. */
      titre: "Un complément vous est demandé",
      /** @relecture Surya — ce que fait le bouton. */
      aide: "Une fois votre dossier complété, renvoyez-le à l'équipe Berceo. Il garde sa place dans la file.",
      /** @relecture Surya — le bouton. */
      bouton: "Renvoyer mon dossier",
      enCours: "Envoi en cours",
      /** @relecture Surya — après le renvoi, dans l'espace. */
      envoye: "Votre dossier est renvoyé. Nous le vérifierons à nouveau dans les 24 heures ouvrables.",
      /** @relecture Surya — dossier incomplet ou déjà renvoyé. */
      incomplet: "Votre dossier n'est pas complet. Vérifiez votre profil et vos justificatifs, puis réessayez.",
    },

    reouverture: {
      /** @relecture Surya — bouton qui déverrouille profession et justificatifs d'un profil validé. */
      /** @relecture Surya — nom proposé : le bouton rouvre le dossier pour une nouvelle vérification. */
      bouton: "Rouvrir mon dossier pour une nouvelle vérification",
      /** @relecture Surya — la confirmation que demande le spec. */
      titre: "Votre profil sera vérifié à nouveau",
      /** @relecture Surya — la dernière phrase annonce le retrait de ses disponibilités en attente (reservations-reponse-suspendue, D-147). */
      description:
        "Changer de profession ou de justificatifs demande une nouvelle vérification par l'équipe Berceo. Votre profil restera masqué jusqu'à ce qu'elle soit faite, et vous confirmerez à nouveau vos déclarations. Vos disponibilités en attente de réponse seront retirées.",
      confirmer: "Oui, modifier mon dossier",
      annuler: "Non, garder mon profil tel quel",
    },

    erreurs: {
      /** @relecture Surya — messages d'erreur des champs. */
      requis: "Ce champ est obligatoire.",
      profession: "Choisissez une profession dans la liste.",
      etudiantesFermees:
        "Berceo n'accueille pas encore les étudiantes sages-femmes. Choisissez une autre profession.",
      communesMin: "Choisissez au moins une commune.",
      communesMax: "Choisissez cinquante communes au plus.",
      commune: "Choisissez les communes dans la liste proposée.",
      /** @relecture Surya — profil-tarifs. */
      tarif: "Indiquez un montant entier à partir de 130 €.",
      /** @relecture Surya — profil-tarifs. */
      tarifHeure: "Indiquez un montant entier à partir de 1 €.",
      bioLongue: "Votre présentation dépasse 500 caractères.",
      formationsLongues: "Vos formations dépassent 300 caractères.",
      /** @relecture Surya — une langue hors de la liste (profil-langues). */
      langue: "Choisissez les langues dans la liste proposée.",
      /** @relecture Surya — un rayon hors des sept choix (profil-zone-rayon-saisie). */
      rayon: "Choisissez une distance dans la liste.",
      photo: "Ajoutez une photo de vous.",
      /** @relecture Surya — le numéro est facultatif, l'erreur ne vient que d'un numéro mal saisi. */
      inami: "Le numéro INAMI compte onze chiffres.",
      document: "Ajoutez ce justificatif.",
      /** @relecture Surya — sous le statut de l'étape 4 resté vide. */
      statut: "Choisissez votre statut pour continuer.",
      /** @relecture Surya — les neuf cases de l'étape 4 et de la page des nouvelles déclarations. */
      declarations: "Cochez chacune des déclarations et la case de la charte pour continuer.",
      /** @relecture Surya — sous chaque case de l'étape 4 restée vide. */
      caseRequise: "Cochez cette case pour continuer.",
      /** @relecture Surya — erreurs d'envoi de fichier. */
      type: "Ce format n'est pas accepté.",
      taille: "Ce fichier est trop lourd.",
      nombre: "Vous avez déjà déposé trois fichiers pour ce justificatif.",
      genre: "Ce justificatif ne correspond pas à votre profession.",
      contenu: "Ce fichier ne correspond pas à son format. Vérifiez-le et déposez-le à nouveau.",
      echec: "L'envoi n'a pas abouti. Réessayez dans un instant.",
      /** @relecture Surya — nouvelle profession sans ses justificatifs, sur un dossier envoyé. */
      autresJustificatifs:
        "Cette profession demande d'autres justificatifs. Utilisez « Modifier ma profession ou mes justificatifs » pour les déposer.",
      dernier: "Déposez d'abord le nouveau fichier, puis retirez l'ancien.",
      verrouille: "Pour changer de profession ou de justificatifs, utilisez le bouton prévu à cet effet.",
      ferme: "Votre dossier ne peut plus être modifié.",
      generique: "Une erreur est survenue. Réessayez dans un instant.",
    },
  },
});
