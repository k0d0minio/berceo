import { catalogue } from "./locale";

/**
 * The founders' back-office. Entries without a tag are the guide's, verbatim
 * ("L'outil de vérification", "Le backoffice"); every other entry is ours,
 * written in its rules and tagged `@relecture`. `{name}` slots are filled with
 * `fill()`.
 */
export const admin = catalogue({
  fr: {
    /** La file d'attente (verification-back-office). */
    file: {
      titre: "Dossiers en attente de vérification",
      colonnes: {
        nom: "Prénom / Nom",
        profession: "Profession",
        date: "Date d'inscription",
        documents: "Documents déposés",
        statut: "Statut",
      },
      /** @relecture Surya — lu par les lecteurs d'écran seulement : la colonne du bouton (JAM-648). */
      colonneAction: "Action",
      /** @relecture Surya — le bouton qui ouvre un dossier, sur chaque ligne (JAM-648). */
      voir: "Voir le dossier",
      /** @relecture Surya — file vide. */
      vide: "Aucun dossier n'attend de vérification.",
      /** @relecture Surya — les quatre statuts de la file (D-50, D-52). */
      statuts: {
        enAttente: "En attente",
        complementDemande: "Complément demandé",
        complementRecu: "Complément reçu",
        etudiantes: "Étudiantes non admises",
      },
      /** @relecture Surya — nombre de fichiers par justificatif, ex. « diplôme (2) ». */
      nombre: "{document} ({n})",
      /** @relecture Surya — noms courts des justificatifs dans la file. */
      documents: {
        diplome: "diplôme",
        attestation_inscription: "attestation d'inscription",
        photo: "photo",
      },
    },

    /** La page d'un dossier. */
    /** L'état des frais d'inscription d'une professionnelle (JAM-630), sur son dossier et sa fiche. */
    fraisInscription: {
      /** @relecture Surya */
      champ: "Frais d'inscription",
      payee: "Payés le {date}",
      dispensee: "Dispensée (dossier envoyé avant les frais)",
      nonPayee: "Non payés",
      /** @relecture Surya — la liste des frais payés, sous les paiements. */
      listeTitre: "Frais d'inscription payés",
      colonnes: {
        date: "Payés le",
        professionnelle: "Professionnelle",
        montant: "Montant",
      },
      vide: "Aucun frais d'inscription payé.",
    },

    dossier: {
      /** @relecture Surya — titre de la page, le nom de la professionnelle. */
      titre: "Dossier de {nom}",
      /** @relecture Surya — retour à la file. */
      retour: "Revenir aux dossiers en attente",
      /** @relecture Surya — titres des sections. */
      sections: {
        identite: "Identité",
        profil: "Profil",
        justificatifs: "Justificatifs",
        declarations: "Déclarations",
        historique: "Historique du dossier",
        decision: "Décision",
      },
      /** @relecture Surya — libellés de l'identité et du profil. */
      champs: {
        email: "E-mail",
        telephone: "Téléphone",
        compteCree: "Compte créé le",
        dossierEnvoye: "Dossier envoyé le",
        statut: "Statut",
        statutProfessionnel: "Statut professionnel",
        profession: "Profession",
        formations: "Formations complémentaires",
        zone: "Zone d'intervention",
        /** @relecture Surya — le rayon autour de ses communes (profil-zone-rayon-saisie). */
        rayon: "Rayon",
        tarif: "Tarif de nuit",
        /** @relecture Surya — profil-tarifs. */
        tarifHeure: "Heure supplémentaire",
        bio: "Quelques mots sur elle",
        inami: "Numéro INAMI",
        photo: "Photo",
        motif: "Dernier motif",
      },
      /** @relecture Surya — valeurs absentes. */
      aucune: "Aucune",
      nonRenseigne: "Non renseigné",
      /** @relecture Surya — le numéro INAMI est facultatif (onboarding-retour-1). */
      inamiNonRenseigne: "INAMI non renseigné",
      /** @relecture Surya — tarif affiché. */
      tarif: "{montant} € par nuit",
      /** @relecture Surya — profil-tarifs. */
      tarifHeure: "{montant} € par heure",
      /** @relecture Surya — états du dossier hors file. */
      etats: {
        brouillon: "Dossier en cours de remplissage",
        en_attente: "En attente",
        complement_demande: "Complément demandé",
        valide: "Profil validé",
        refuse: "Profil refusé",
      },
      /** @relecture Surya — les justificatifs. */
      ouvrir: "Ouvrir dans un nouvel onglet",
      pdfIndisponible: "L'aperçu n'est pas disponible sur cet appareil.",
      /** @relecture Surya — photo du dossier que le serveur ne sert pas. */
      photoIndisponible: "Cette photo ne s'affiche pas. Ouvrez-la dans un nouvel onglet ou demandez-la à la professionnelle.",
      aucunDocument: "Aucun fichier déposé.",
      /** @relecture Surya — déclarations. */
      accepteeLe: "Acceptée le {date} (version {version})",
      /** @relecture Surya — historique vide. */
      aucunHistorique: "Aucune action sur ce dossier pour le moment.",
      /** @relecture Surya — pas de décision possible dans cet état. */
      sansDecision: "Ce dossier n'attend pas de décision.",
      /** @relecture Surya — dossier d'étudiante retenu par le réglage (D-52). */
      etudiantesRetenue:
        "Berceo n'accueille pas les étudiantes sages-femmes pour le moment. Ce dossier peut recevoir une demande de complément ou un refus, et pourra être validé une fois le réglage activé.",
      procedure: {
        /** @relecture Surya — le titre de la liste de vérification avant « Valider le profil ». */
        titre: "Procédure de vérification",
        /** @relecture Surya — les cases, dans l'ordre de Berceo. */
        diplomeRecu: "Diplôme reçu",
        diplomeLisible: "Diplôme lisible",
        nomIdentique: "Nom identique au compte",
        professionCoherente: "Profession cohérente",
        inami: "INAMI vérifié (si applicable)",
        scolarite: "Attestation de scolarité (étudiantes)",
        casier: "Casier judiciaire déclaré vierge",
      },
    },

    /** Les trois actions et leurs confirmations. */
    decisions: {
      valider: "Valider le profil",
      complement: "Demander un complément",
      refuser: "Refuser le profil",
      confirmation: {
        /** La confirmation du guide, avec le prénom et le nom. */
        valider:
          "Êtes-vous sûre de vouloir valider le profil de {nom} ? Cette action activera son compte et rendra son profil visible.",
        /** @relecture Surya — titre de la confirmation de validation. */
        validerTitre: "Valider le profil",
        /** @relecture Surya — confirmation de la demande de complément. */
        complementTitre: "Demander un complément à {nom}",
        complement:
          "Indiquez ce qui manque. Le motif lui sera envoyé par e-mail et s'affichera dans son espace.",
        /** @relecture Surya — confirmation du refus. */
        refuserTitre: "Refuser le profil de {nom}",
        refuser:
          "Indiquez la raison du refus. Elle lui sera envoyée par e-mail et s'affichera dans son espace. Un refus est définitif.",
        /** @relecture Surya — champ du motif. */
        motif: "Motif",
        motifAide: "1 000 caractères au plus.",
        /** @relecture Surya — réponses. */
        oui: "Oui, confirmer",
        non: "Non, revenir au dossier",
      },
      /** @relecture Surya — résultats et erreurs. */
      resultats: {
        valider: "Le profil est validé. L'e-mail de validation est envoyé.",
        complement: "Le complément est demandé. L'e-mail est envoyé.",
        refuser: "Le profil est refusé. L'e-mail est envoyé.",
        emailEchec:
          "La décision est enregistrée, mais l'e-mail n'a pas pu partir. Prévenez la professionnelle autrement.",
      },
      erreurs: {
        motifRequis: "Indiquez un motif.",
        motifLong: "Le motif dépasse 1 000 caractères.",
        traite: "Ce dossier a déjà été traité. Rechargez la page pour voir son état.",
        etudiantes: "Berceo n'accueille pas les étudiantes sages-femmes pour le moment. Ce profil ne peut pas être validé.",
        generique: "Une erreur est survenue. Réessayez dans un instant.",
      },
    },

    /** Le journal des actions administratives. */
    journal: {
      titre: "Journal des actions administratives",
      colonnes: {
        date: "Date",
        heure: "Heure",
        action: "Action",
        compte: "Compte concerné",
        administrateur: "Administrateur",
      },
      /** @relecture Surya — intitulés des actions. */
      actions: {
        profil_valide: "Profil validé",
        complement_demande: "Complément demandé",
        profil_refuse: "Profil refusé",
        reglage_etudiantes: "Réglage : étudiantes sages-femmes",
        documents_supprimes: "Documents supprimés",
        frais_rembourses: "Frais de service remboursés",
        compte_suspendu: "Compte suspendu",
        compte_reactive: "Compte réactivé",
        compte_supprime: "Compte supprimé",
        utilisateur_contacte: "Utilisateur contacté",
        signalement_traite: "Signalement traité",
        reglage_delai_annulation: "Réglage : délai d'annulation",
        /** @relecture Surya — les actions des fondatrices sur une garde et ses frais (annulations-back-office). */
        credit_accorde: "Crédit Berceo accordé",
        garde_annulee_berceo: "Garde annulée par Berceo",
        /** @relecture Surya — les codes promo (JAM-304). */
        code_promo_cree: "Code promo créé",
        code_promo_desactive: "Code promo désactivé",
        /** @relecture Surya — JAM-943. */
        nouvelle_verification_demandee: "Nouvelle vérification demandée",
      },
      /** @relecture Surya — détail du réglage, de la purge, du message et du signalement. */
      details: {
        etudiantesAdmises: "étudiantes admises",
        etudiantesNonAdmises: "étudiantes non admises",
        purge: "30 jours après le refus",
        suppression: "après la suppression du compte",
        objet: "Objet : {objet}",
        garde: "Garde du {date}",
        delai: "{heures} heures avant le début de la garde",
      },
      /** @relecture Surya — l'auteur d'une action automatique. */
      automatique: "Berceo (automatique)",
      /** @relecture Surya — journal vide. */
      vide: "Aucune action enregistrée.",
    },

    reglages: {
      /** @relecture Surya — titre de la section des réglages. */
      titre: "Réglages",
    },

    /** Le réglage des étudiantes sages-femmes (D-7). */
    etudiantes: {
      /** @relecture Surya — nom du réglage, repris du spec. */
      titre: "Accueillir les étudiantes sages-femmes",
      /** @relecture Surya — ce que fait le réglage. */
      description:
        "Activé, « étudiante sage-femme, 3e année » et « étudiante sage-femme, 4e année » sont proposés aux professionnelles qui s'inscrivent. Désactivé, ils ne le sont plus, et les dossiers qui portent déjà l'un d'eux le gardent.",
      /** @relecture Surya — état du réglage. */
      active: "Activé",
      desactive: "Désactivé",
      /** @relecture Surya — dernier changement. */
      modifie: "Modifié le {date} par {nom}",
      jamais: "Jamais modifié",
      /** @relecture Surya — boutons et confirmation. */
      activer: "Activer",
      desactiver: "Désactiver",
      confirmation: {
        titreActiver: "Accueillir les étudiantes sages-femmes ?",
        titreDesactiver: "Ne plus accueillir les étudiantes sages-femmes ?",
        descriptionActiver:
          "Les professionnelles qui s'inscrivent pourront choisir « étudiante sage-femme, 3e année » ou « étudiante sage-femme, 4e année ».",
        descriptionDesactiver:
          "Ces deux choix ne seront plus proposés. Les dossiers qui portent déjà l'un d'eux le garderont.",
        oui: "Oui, confirmer",
        non: "Non, ne rien changer",
      },
      /** @relecture Surya — échec de l'enregistrement. */
      erreur: "Le réglage n'a pas pu être enregistré. Réessayez dans un instant.",
    },

    /**
     * Le délai d'annulation (annulations-delai-et-motif, les réponses [9.2]) :
     * combien d'heures avant le début une annulation devient tardive. Le
     * barème des frais qui le lit arrive avec annulations-table.
     */
    delaiAnnulation: {
      /** @relecture Surya — nom du réglage. */
      titre: "Délai d'annulation",
      /** @relecture Surya — ce que fait le réglage. */
      description:
        "Une annulation faite moins de ce nombre d'heures avant le début de la garde est tardive. Le délai se compte en heures entières, de 1 à 168.",
      /** @relecture Surya — valeur actuelle. */
      actuel: "{heures} heures avant le début de la garde",
      /** @relecture Surya — dernier changement. */
      modifie: "Modifié le {date} par {nom}",
      jamais: "Jamais modifié",
      /** @relecture Surya — le champ et le bouton. */
      champ: "Nouveau délai, en heures",
      enregistrer: "Enregistrer le délai",
      confirmation: {
        titre: "Changer le délai d'annulation ?",
        description: "Le délai passera de {avant} à {apres} heures avant le début de la garde.",
        oui: "Oui, confirmer",
        non: "Non, ne rien changer",
      },
      /** @relecture Surya — valeur refusée, inchangée, ou échec de l'enregistrement. */
      invalide: "Indiquez un nombre entier d'heures, de 1 à 168.",
      inchange: "Le délai est déjà de {heures} heures.",
      erreur: "Le délai n'a pas pu être enregistré. Réessayez dans un instant.",
      /** @relecture Surya — après l'enregistrement. */
      enregistre: "Le délai est enregistré.",
    },

    /** Les avis après les gardes (avis-etoiles, G-03, D-118), en lecture seule. */
    avis: {
      /** @relecture Surya — titre de la page. */
      titre: "Avis après les gardes",
      /** @relecture Surya — ce que la page montre. */
      intro:
        "Chaque avis donné par une famille ou une professionnelle, le plus récent en premier, publié ou non. Un avis compte dans la note dès que les deux côtés ont donné le leur, ou 14 jours après la garde.",
      /** @relecture Surya — colonnes. */
      colonnes: {
        donne: "Donné le",
        garde: "Garde",
        par: "Par",
        sur: "Sur",
        notes: "Étoiles",
        moyenne: "Moyenne",
        etat: "État",
      },
      /** @relecture Surya — le rôle de chaque personne. */
      roles: {
        famille: "famille",
        professionnelle: "professionnelle",
      },
      /** @relecture Surya — une personne et son rôle. */
      personne: "{nom} ({role})",
      /** @relecture Surya — la nuit et la commune de la garde. */
      nuit: "{date}, {commune}",
      /** @relecture Surya — un critère et sa note. */
      critere: "{critere} : {n}",
      /** @relecture Surya — l'état de publication (D-116). */
      etats: {
        publiee: "Publiée",
        enAttente: "En attente de publication",
        annulee: "Garde annulée, ne compte pas",
      },
      /** @relecture Surya — aucun avis encore. */
      vide: "Aucun avis pour l'instant.",
    },

    /** Les frais de service payés par les familles (frais-de-service, D-101, D-93). */
    paiements: {
      /** @relecture Surya — titre de la page. */
      titre: "Paiements des frais de service",
      /** @relecture Surya — colonnes. */
      colonnes: {
        date: "Date",
        famille: "Famille",
        professionnelle: "Professionnelle",
        nuit: "Nuit",
        tarif: "Tarif",
        frais: "Frais",
        statut: "Statut",
        reference: "Référence Stripe",
      },
      /** @relecture Surya — la section des paiements que le bloc « Paiements récents » compte. */
      recents: {
        titre: "Paiements récents",
        colonnes: { date: "Payé le", payeur: "Payé par", type: "Paiement", montant: "Montant" },
        types: { nuit: "Pass Une nuit", inscription: "Frais d'inscription" },
        vide: "Aucun paiement ces 7 derniers jours.",
      },
      /** Le tarif et les frais, l'euro après le nombre. */
      montant: "{montant} €",
      /** @relecture Surya — la part des frais payée par un crédit Berceo (credits-au-paiement). */
      dontCredit: "dont {montant} en crédit Berceo",
      /** @relecture Surya — les statuts d'un paiement. */
      statuts: {
        en_attente: "Paiement en cours",
        payee: "Payés",
        expiree: "Abandonnés",
        echouee: "Échoués",
        remboursee: "Remboursés",
        remboursement_echoue: "Remboursement échoué",
      },
      /** @relecture Surya — pourquoi les frais ont été remboursés. */
      raisons: {
        annulation_professionnelle: "annulation par la professionnelle",
        reservation_impossible: "réservation devenue impossible",
        berceo: "remboursés par Berceo",
        stripe: "remboursés depuis Stripe",
      },
      /** @relecture Surya — date et raison d'un remboursement. */
      rembourse: "le {date}, {raison}",
      /** @relecture Surya — des frais encore dus après l'annulation par la professionnelle (D-162). */
      aRembourser: "À rembourser",
      /** @relecture Surya — pourquoi ces frais sont à rembourser (D-2). */
      aRembourserDetail: "Garde annulée par la professionnelle, frais dus en entier.",
      /** @relecture Surya — des frais devenus un crédit Berceo de la famille (annulations-table). */
      devenusCredit: "Devenus un crédit Berceo",
      /** @relecture Surya — compte supprimé depuis. */
      inconnu: "Compte supprimé",
      /** @relecture Surya — le bouton et sa confirmation (D-24). */
      rembourser: "Rembourser les frais",
      confirmation: {
        titre: "Rembourser les frais de {nom}",
        description:
          "Les frais de service de {montant} seront intégralement remboursés à la famille. La garde n'est pas annulée. Le motif sera inscrit au journal.",
        /** @relecture Surya — la même confirmation, sur des frais à rembourser (D-164). */
        descriptionARembourser:
          "La professionnelle a annulé cette garde. Les frais de service de {montant} sont dus en entier à la famille. Le motif sera inscrit au journal.",
        /** @relecture Surya — la part payée par crédit revient au crédit de la famille (credits-au-paiement). */
        creditRendu: "La part réglée en crédit Berceo, {montant}, revient au crédit de la famille. Elle n'est pas remboursée sur une carte.",
        motif: "Motif",
        motifAide: "Le motif reste interne à Berceo.",
        oui: "Oui, rembourser",
        non: "Non, ne rien changer",
      },
      /** @relecture Surya — le détail de la ligne du journal. */
      detailJournal: "{montant} €, {motif}",
      /** @relecture Surya — résultats du bouton. */
      resultats: {
        rembourses: "Les frais ont été remboursés.",
        echec: "Stripe n'a pas pu rembourser ces frais. Réessayez dans un instant.",
        statut: "Ces frais ne peuvent pas être remboursés.",
        /** @relecture Surya — des frais devenus un crédit Berceo ne sont pas remboursés en plus (annulations-table). */
        credit: "Ces frais sont devenus un crédit Berceo. Ils ne peuvent pas être remboursés en plus.",
        generique: "Le remboursement n'a pas pu être fait. Réessayez dans un instant.",
      },
      /** @relecture Surya — liste vide et pagination. */
      vide: "Aucun paiement enregistré.",
      precedente: "Page précédente",
      suivante: "Page suivante",
      page: "Page {n} sur {total}",
      /** @relecture Surya — le filtre des paiements récents (back-office-admin, D-133). */
      filtres: {
        /** @relecture Surya — le nom des filtres pour les lecteurs d'écran (D-164). */
        libelle: "Filtrer les paiements",
        recents: "Payés ces 7 derniers jours",
        tous: "Tous les paiements",
        /** @relecture Surya — le filtre des frais à rembourser (D-164). */
        aRembourser: "À rembourser",
      },
      /** @relecture Surya — aucun paiement récent. */
      videRecents: "Aucun frais payé ces 7 derniers jours.",
      /** @relecture Surya — aucun frais à rembourser (D-164). */
      videARembourser: "Aucun frais à rembourser.",
    },

    /** Les abonnements des familles (abonnements-back-office). */
    abonnements: {
      /** @relecture Surya — titre de la page. */
      titre: "Abonnements des familles",
      /** @relecture Surya — colonnes. */
      colonnes: {
        famille: "Famille",
        formule: "Formule",
        statut: "Statut",
        debut: "Début",
        renouvellement: "Renouvellement",
        grace: "Période de grâce",
        stripe: "Stripe",
        /** @relecture Surya — le code promo du premier paiement (JAM-304). */
        codePromo: "Code promo",
      },
      /** @relecture Surya — le code et sa remise (« BIENVENUE, 5,00 € »). */
      remise: "{code}, {montant} €",
      /** La formule une nuit, sous les abonnements (JAM-304). */
      nuits: {
        /** @relecture Surya — titre de la section. */
        titre: "Formules Une nuit",
        /** @relecture Surya — colonnes. */
        colonnes: {
          famille: "Famille",
          statut: "Statut",
          payeLe: "Payée le",
          montant: "Montant payé",
          codePromo: "Code promo",
          stripe: "Stripe",
        },
        /** @relecture Surya — l'état d'une formule une nuit. */
        etats: {
          en_attente: "Paiement en cours",
          ouverte: "Active",
          utilisee: "Utilisée",
          terminee: "Non payée",
        },
        /** @relecture Surya — un montant en euros. */
        montant: "{montant} €",
        /** @relecture Surya — le lien vers le paiement dans Stripe. */
        voirStripe: "Voir dans Stripe",
        /** @relecture Surya — liste vide. */
        vide: "Aucune formule Une nuit payée.",
      },
      /** @relecture Surya — l'état d'un abonnement, les mots de « Votre abonnement » quand ils existent. */
      etats: {
        en_attente: "Premier paiement en cours",
        active: "Actif",
        resiliee: "Résiliation programmée",
        grace: "Paiement en attente",
        suspendue: "Suspendu",
        terminee: "Terminé",
      },
      /** @relecture Surya — la date dans la colonne du renouvellement, quand l'abonnement ne se renouvelle plus. */
      finLe: "Fin le {date}",
      termineLe: "Terminé le {date}",
      /** @relecture Surya — la fin de la période de grâce. */
      graceJusquau: "Jusqu'au {date}",
      /** @relecture Surya — le lien vers l'abonnement dans Stripe. */
      voirStripe: "Voir dans Stripe",
      /** @relecture Surya — compte supprimé depuis. */
      inconnu: "Compte supprimé",
      /** @relecture Surya — les filtres (D-133). */
      filtres: {
        libelle: "Filtrer les abonnements",
        tous: "Tous les abonnements",
        actifs: "Actifs",
      },
      /** @relecture Surya — listes vides. */
      vide: "Aucun abonnement enregistré.",
      videActifs: "Aucun abonnement actif.",
    },

    /** La navigation de chaque page de l'administration (back-office-admin, D-132). */
    /** « Codes promo » (JAM-304) : les fondatrices créent et désactivent les codes, Stripe les garde. */
    codesPromo: {
      /** @relecture Surya — titre de la page. */
      titre: "Codes promo",
      /** @relecture Surya — l'introduction ; les abonnements et la formule Une nuit (JAM-629, JAM-961). */
      intro:
        "Un code promo réduit le premier paiement d'un abonnement famille ou le paiement de la formule Une nuit. Il ne s'applique pas aux frais d'inscription des professionnelles. La famille le saisit sur la page de paiement de Stripe.",
      /** @relecture Surya — le formulaire. */
      formulaire: {
        titre: "Créer un code",
        code: "Code",
        codeAide: "De 3 à 30 lettres ou chiffres, sans espace. Il est mis en majuscules.",
        type: "Type de remise",
        pourcentage: "Pourcentage",
        montant: "Montant en euros",
        valeur: "Remise",
        /** @relecture Surya — l'unité de la remise, selon le type choisi. */
        unitePourcentage: "%",
        uniteEuros: "€",
        valeurAide: "Un pourcentage entier de 1 à 100, ou un montant en euros (par exemple 5 ou 5,50).",
        fin: "Date de fin (facultatif)",
        finAide: "Le code n'est plus accepté après ce jour.",
        utilisations: "Nombre maximal d'utilisations (facultatif)",
        creer: "Créer le code",
      },
      /** @relecture Surya — les erreurs du formulaire. */
      erreurs: {
        code: "Saisissez un code de 3 à 30 lettres ou chiffres.",
        remise: "Saisissez un pourcentage entier de 1 à 100, ou un montant en euros supérieur à 0.",
        fin: "Choisissez une date d'aujourd'hui ou plus tard.",
        utilisations: "Saisissez un nombre entier à partir de 1.",
        pris: "Ce code existe déjà dans Stripe. Choisissez un autre code.",
        generique: "Le code n'a pas pu être créé. Réessayez dans un instant.",
      },
      /** @relecture Surya — la confirmation. */
      cree: "Le code {code} est créé.",
      /** @relecture Surya — colonnes de la liste. */
      colonnes: {
        code: "Code",
        remise: "Remise",
        fin: "Fin",
        utilisations: "Utilisations",
        statut: "Statut",
        action: "Action",
      },
      /** @relecture Surya — les valeurs de la liste. */
      remisePourcentage: "{valeur} %",
      remiseMontant: "{valeur} €",
      utilisationsSur: "{n} sur {max}",
      actif: "Actif",
      desactive: "Désactivé",
      /** @relecture Surya — le bouton et sa confirmation. */
      desactiver: "Désactiver",
      confirmation: "Désactiver le code {code} ? Les familles ne pourront plus l'utiliser. Cette action est définitive.",
      annuler: "Annuler",
      erreurDesactivation: "Le code n'a pas pu être désactivé. Réessayez dans un instant.",
      /** @relecture Surya — liste vide, ou Stripe illisible. */
      vide: "Aucun code promo.",
      illisible: "La liste des codes n'a pas pu être lue dans Stripe. Réessayez dans un instant.",
      /** Les cartes cadeaux (JAM-961) : les cartes vendues et le prix de la carte de chaque formule. */
      cartes: {
        /** @relecture Surya — titre de la liste des cartes vendues. */
        titre: "Cartes cadeaux vendues",
        vide: "Aucune carte cadeau vendue.",
        colonnes: {
          acheteur: "Acheteur",
          formule: "Formule",
          prix: "Prix payé",
          fin: "Fin de validité",
          etat: "État",
        },
        /** @relecture Surya — l'état d'une carte. */
        etats: { non_utilisee: "Non utilisée", utilisee: "Utilisée", expiree: "Expirée" },
        /** @relecture Surya — le prix de vente de la carte de chaque formule. */
        prixTitre: "Prix de vente des cartes",
        prixIntro:
          "Par défaut, une carte coûte le prix de sa formule. Saisissez un prix plus bas pour la vendre moins cher, ou videz le champ pour revenir au prix de la formule.",
        /** @relecture Surya — à côté du champ vide : la carte se vend au prix de la formule. */
        prixDeLaFormule: "Prix de la formule",
        prixColonnes: { formule: "Formule", valeur: "Prix de la formule", prix: "Prix de la carte" },
        /** @relecture Surya — le champ de prix, en euros, sans le symbole. */
        prixChamp: "Prix de la carte {formule}, en euros",
        enregistrer: "Enregistrer",
        enregistre: "Prix enregistré.",
        erreurPrix: "Saisissez un prix en euros, d'au moins 0,50 €, qui ne dépasse pas le prix de la formule.",
        erreurGenerique: "Le prix n'a pas pu être enregistré. Réessayez dans un instant.",
        illisible: "Les cartes cadeaux n'ont pas pu être lues. Réessayez dans un instant.",
      },
    },

    nav: {
      /** @relecture Surya — nom de la navigation pour les lecteurs d'écran. */
      libelle: "Navigation de l'administration",
      vueEnsemble: "Vue d'ensemble",
      /** @relecture Surya — entrées de la navigation. */
      dossiers: "Dossiers",
      utilisateurs: "Utilisateurs",
      demandes: "Demandes",
      reservations: "Réservations",
      signalements: "Signalements",
      paiements: "Paiements",
      abonnements: "Abonnements",
      codesPromo: "Codes promo",
      avis: "Avis",
      /** @relecture Surya — la liste des communes et de leurs liens à partager (JAM-361). */
      communes: "Communes",
      journal: "Journal",
      /** @relecture Surya — les réglages de la plateforme, sortis de la page des dossiers. */
      reglages: "Réglages",
    },

    /** Le tableau de bord (le guide, « Le backoffice »). */
    vueEnsemble: {
      titre: "Vue d'ensemble",
      blocs: {
        dossiers: "Dossiers en attente de validation",
        reservations: "Réservations en cours",
        signalements: "Signalements à traiter",
        /** @relecture Surya — le bloc des paiements récents (JAM-945). */
        paiements: "Paiements récents",
        /** @relecture Surya — le bloc des abonnements (abonnements-back-office). */
        abonnements: "Abonnements actifs",
        /** @relecture Surya — le bloc des comptes récents (JAM-945). */
        comptes: "Comptes récents",
      },
      /** @relecture Surya — ce que chaque chiffre compte (D-133). */
      precisions: {
        dossiers: "Dossiers envoyés ou en attente d'un complément",
        reservations: "Gardes confirmées à venir ou en cours",
        signalements: "Gardes annulées et absences signalées, pas encore traitées",
        paiements: "Pass Une nuit et frais d'inscription payés ces 7 derniers jours",
        abonnements: "Abonnements en cours, période de grâce comprise",
        comptes: "Les cinq derniers comptes créés",
      },
      /** @relecture Surya — le type d'un compte dans « Comptes récents » (JAM-945). */
      types: {
        parent: "Famille",
        professionnel: "Professionnelle",
      },
      /** @relecture Surya — le bloc des demandes ouvertes, le mot du filtre « ouverte ». */
      demandesOuvertes: "Demandes ouvertes",
      /** @relecture Surya — le lien de chaque bloc. */
      voir: "Voir la liste complète",
    },

    /** La page des dossiers : la file et le réglage des étudiantes, déplacés de l'accueil (D-132). */
    dossiers: {
      /** @relecture Surya — titre de la page. */
      titre: "Dossiers",
    },

    /** La gestion des utilisateurs (le guide, « Le backoffice »). */
    utilisateurs: {
      /** @relecture Surya — titre de la page. */
      titre: "Utilisateurs",
      recherche: "Rechercher un utilisateur par nom, e-mail ou téléphone",
      /** @relecture Surya — boutons de la recherche. */
      rechercher: "Rechercher",
      effacer: "Effacer la recherche",
      /** @relecture Surya — ce que la liste montre. */
      recents: "Les comptes les plus récents, du plus récent au plus ancien.",
      resultats: "Comptes trouvés pour « {q} »",
      /** @relecture Surya — le filtre par rôle. */
      filtres: {
        libelle: "Rôle",
        tous: "Tous",
        parent: "Familles",
        professionnel: "Professionnelles",
      },
      /** @relecture Surya — colonnes. */
      colonnes: {
        nom: "Nom",
        role: "Rôle",
        email: "E-mail",
        telephone: "Téléphone",
        etat: "État",
        inscription: "Inscription",
      },
      /** @relecture Surya — les rôles ; « Pro » est admis dans le back-office seulement. */
      roles: {
        parent: "Famille",
        professionnel: "Pro",
        admin: "Admin",
      },
      /** @relecture Surya — l'état d'un compte. */
      etats: {
        actif: "Actif",
        suspendu: "Suspendu",
        supprime: "Supprimé",
      },
      voirProfil: "Voir le profil",
      /** @relecture Surya — aucun résultat. */
      vide: "Aucun compte ne correspond à cette recherche.",
    },

    /** La fiche d'un compte (« Voir le profil »). */
    compte: {
      /** @relecture Surya — titre de l'onglet : le nom de la personne. */
      titre: "{nom}",
      /** @relecture Surya — titres des sections. */
      sections: {
        identite: "Identité",
        activite: "Activité",
        gardes: "Gardes à venir ou en cours",
        actions: "Actions",
        historique: "Historique du compte",
      },
      /** @relecture Surya — libellés. */
      champs: {
        role: "Rôle",
        email: "E-mail",
        telephone: "Téléphone",
        inscription: "Compte créé le",
        etat: "État",
        commune: "Commune",
        dossier: "Dossier",
        profession: "Profession",
        communes: "Communes desservies",
        /** @relecture Surya — le rayon autour de ses communes (profil-zone-rayon-saisie). */
        rayon: "Rayon",
        tarif: "Tarif de nuit",
        note: "Note",
        /** @relecture Surya — la ligne d'abonnement d'une famille (abonnements-back-office). */
        abonnement: "Abonnement",
        etatAbonnement: "État de l'abonnement",
        /** @relecture Surya — l'adresse et la ligne de contexte d'une famille (JAM-649). */
        adresse: "Adresse",
        contexte: "Contexte",
      },
      /** @relecture Surya — la boîte de l'adresse (JAM-649). */
      boite: "boîte {boite}",
      /** @relecture Surya — une famille qui n'a jamais eu d'abonnement. */
      sansAbonnement: "Aucun abonnement",
      /** @relecture Surya — l'état avec sa date. */
      suspenduLe: "Suspendu depuis le {date}",
      supprimeLe: "Supprimé le {date}",
      /** @relecture Surya — la note et le nombre de gardes. */
      note: "{note} sur 5, {n} gardes",
      sansNote: "Pas encore de note",
      nonRenseigne: "Non renseigné",
      aucune: "Aucune",
      /** @relecture Surya — les compteurs et leurs liens. */
      compteurs: {
        demandes: "Demandes publiées : {n}",
        reponses: "Réponses données : {n}",
        gardes: "Gardes réservées : {n}",
      },
      liens: {
        demandes: "Voir ses demandes",
        gardes: "Voir ses réservations",
        dossier: "Ouvrir son dossier",
      },
      /** @relecture Surya — une garde à venir, l'autre personne et son téléphone. */
      garde: "{date} à {heure}, avec {nom} ({telephone})",
      aucuneGarde: "Aucune garde à venir ou en cours.",
      /** @relecture Surya — pas d'action possible. */
      sansActionAdmin: "Aucune action n'est possible sur un compte administrateur.",
      sansActionSupprime: "Ce compte est supprimé. Aucune action n'est plus possible.",
      /** @relecture Surya — historique vide. */
      aucunHistorique: "Aucune action sur ce compte pour le moment.",
    },

    /** Les actions sur un compte (le guide, « Le backoffice »), et leurs confirmations. */
    actionsCompte: {
      contacter: "Contacter l'utilisateur",
      suspendre: "Suspendre le compte",
      reactiver: "Réactiver le compte",
      supprimer: "Supprimer le compte",
      nouvelleVerification: "Demander une nouvelle vérification",
      /** @relecture Surya — chaque confirmation affiche le nom de la personne (le guide). */
      confirmation: {
        suspendreTitre: "Suspendre le compte de {nom} ?",
        suspendre:
          "{nom} ne pourra plus se connecter et n'apparaîtra plus sur Berceo. Ses réponses en attente sont retirées et ses demandes ouvertes annulées.",
        /** @relecture Surya — le motif de la suspension, envoyé par e-mail à la personne. */
        suspendreMotif: "Motif",
        suspendreMotifAide: "1 000 caractères au plus. Il sera envoyé par e-mail à la personne.",
        suspendreGardes:
          "Ces gardes ne sont pas annulées. Prévenez vous-même les personnes concernées :",
        /** @relecture Surya — JAM-943: le profil est caché, le motif part par e-mail, les gardes confirmées restent. */
        nouvelleVerificationTitre: "Demander une nouvelle vérification à {nom}",
        nouvelleVerification:
          "Le profil de {nom} n'apparaîtra plus sur Berceo tant qu'elle n'aura pas renvoyé son dossier et qu'il n'aura pas été validé. Le motif lui est envoyé par e-mail. Ses gardes déjà confirmées ne sont pas annulées.",
        reactiverTitre: "Réactiver le compte de {nom} ?",
        reactiver:
          "{nom} pourra de nouveau se connecter. Ce qui a été retiré ou annulé pendant la suspension n'est pas rétabli.",
        supprimerTitre: "Supprimer le compte de {nom} ?",
        supprimer:
          "Cette action est irréversible. Ses coordonnées, son profil et ses documents sont effacés. Ses demandes, gardes, paiements et avis restent enregistrés sous « Compte supprimé ».",
        nom: "Pour confirmer, saisissez son nom de famille : {nom}",
        oui: "Oui, confirmer",
        non: "Non, ne rien changer",
      },
      /** @relecture Surya — pourquoi la suppression n'est pas proposée. */
      indisponible: {
        nonSuspendu: "Suspendez d'abord le compte.",
        gardesAVenir: "Des gardes sont à venir.",
      },
      /** @relecture Surya — résultats. */
      resultats: {
        suspendu: "Le compte est suspendu.",
        reactive: "Le compte est réactivé.",
        /** @relecture Surya — JAM-943. */
        nouvelleVerification: "La nouvelle vérification est demandée. L'e-mail est envoyé.",
        supprime: "Le compte est supprimé.",
        contacte: "Votre message est envoyé.",
      },
      /** @relecture Surya — erreurs. */
      erreurs: {
        admin: "Un compte administrateur ne peut pas être modifié ici.",
        supprime: "Ce compte est supprimé.",
        dejaSuspendu: "Ce compte est déjà suspendu. Rechargez la page.",
        nonSuspendu: "Ce compte n'est pas suspendu. Rechargez la page.",
        gardesAVenir: "Des gardes sont à venir sur ce compte. Il ne peut pas être supprimé.",
        nomDifferent: "Le nom saisi ne correspond pas.",
        introuvable: "Ce compte n'existe pas.",
        envoi: "Le message n'a pas pu partir. Réessayez dans un instant.",
        motifRequis: "Indiquez un motif.",
        motifLong: "Le motif dépasse 1 000 caractères.",
        generique: "Une erreur est survenue. Réessayez dans un instant.",
      },
      /** @relecture Surya — le message envoyé depuis l'administration (D-138). */
      contact: {
        titre: "Écrire à {nom}",
        description:
          "Le message part de l'adresse de Berceo. Sa réponse arrivera à l'adresse e-mail de votre compte.",
        objet: "Objet",
        message: "Message",
        messageAide: "5 000 caractères au plus. Une ligne vide sépare deux paragraphes.",
        envoyer: "Envoyer le message",
        annuler: "Annuler",
        erreurs: {
          objetRequis: "Indiquez un objet.",
          objetLong: "L'objet dépasse 150 caractères.",
          messageRequis: "Écrivez un message.",
          messageLong: "Le message dépasse 5 000 caractères.",
        },
      },
    },

    /** Toutes les demandes de garde. */
    demandes: {
      /** @relecture Surya — titre de la page. */
      titre: "Demandes",
      /** @relecture Surya — colonnes. */
      colonnes: {
        nuit: "Nuit",
        commune: "Commune",
        famille: "Famille",
        reponses: "Réponses",
        etat: "État",
      },
      /** @relecture Surya — filtres. */
      filtres: {
        toutes: "Toutes",
        ouverte: "Ouvertes",
        passee: "Passées",
        attribuee: "Attribuées",
        annulee: "Annulées",
      },
      /** @relecture Surya — la nuit, l'urgence. */
      nuit: "{date} à {heure}",
      urgente: "Urgente",
      /** @relecture Surya — le filtre sur une famille. */
      deCompte: "Les demandes de {nom}",
      toutesLesDemandes: "Voir toutes les demandes",
      /** @relecture Surya — liste vide. */
      vide: "Aucune demande.",
      /** @relecture Surya — liste vide d'un filtre, qui le nomme. */
      videFiltre: {
        ouverte: "Aucune demande ouverte.",
        passee: "Aucune demande passée.",
        attribuee: "Aucune demande attribuée.",
        annulee: "Aucune demande annulée.",
      },
      /** @relecture Surya — la réponse facultative de la famille, dépliée sous la ligne (demande-motif-facultatif). */
      motif: "Motif de la famille",
    },

    /** Toutes les réservations. */
    reservations: {
      /** @relecture Surya — titre de la page. */
      titre: "Réservations",
      /** @relecture Surya — colonnes. */
      colonnes: {
        nuit: "Nuit",
        famille: "Famille",
        professionnelle: "Professionnelle",
        tarif: "Tarif",
        etat: "État",
      },
      /** @relecture Surya — filtres ; « En cours » compte les gardes à venir et celles de cette nuit. */
      filtres: {
        toutes: "Toutes",
        "en-cours": "En cours",
        "a-venir": "À venir",
        commencee: "Cette nuit",
        terminee: "Terminées",
        annulee: "Annulées",
      },
      /** @relecture Surya — compte suspendu. */
      suspendu: "Suspendu",
      /** @relecture Surya — le filtre sur un compte. */
      deCompte: "Les réservations de {nom}",
      toutesLesReservations: "Voir toutes les réservations",
      /** @relecture Surya — liste vide. */
      vide: "Aucune réservation.",
      /** @relecture Surya — la colonne et le bouton de l'annulation par Berceo (annulations-back-office). */
      action: "Action",
      annuler: "Annuler la garde",
      /** @relecture Surya — la confirmation (D-24) : la note reste interne, les deux parties reçoivent un e-mail. */
      annulation: {
        titre: "Annuler la garde du {date} pour Berceo",
        description:
          "La garde entre {famille} et {professionnelle} est annulée. Les deux parties reçoivent un e-mail, sans votre note. L'action est inscrite au journal et ne peut pas être annulée.",
        motif: "Note",
        motifAide: "500 caractères au plus. La note reste interne à Berceo.",
        oui: "Oui, annuler la garde",
        non: "Non, ne rien changer",
      },
      /** @relecture Surya — la page d'une réservation : titre, retour, sections et libellés. */
      page: {
        titre: "Réservation du {date}",
        retour: "Retour aux réservations",
        sections: {
          demande: "La demande",
          famille: "La famille",
          professionnelle: "La professionnelle",
          garde: "La garde",
          journal: "Le journal",
        },
        champs: {
          nuit: "Nuit",
          heuresSupplementaires: "Heures supplémentaires",
          tarifNuit: "Tarif de la nuit",
          tarifHeure: "Tarif de l'heure supplémentaire",
          statutDemande: "État de la demande",
          adresse: "Adresse",
          etat: "État de la garde",
        },
        /** La boîte de l'adresse. */
        boite: "boîte {boite}",
        aucunJournal: "Aucune ligne du journal pour cette garde.",
      },
      /** @relecture Surya — résultats de l'annulation par Berceo. */
      annulationResultats: {
        ok: "La garde est annulée. Les deux parties sont prévenues.",
        refuse: "Cette garde ne peut plus être annulée. Rechargez la page.",
        generique: "Une erreur est survenue. Réessayez dans un instant.",
      },
    },

    /** @relecture Surya — la note d'une fondatrice, 500 caractères au plus (annulations-back-office). */
    note: {
      motifRequis: "Écrivez une note.",
      motifLong: "La note dépasse 500 caractères.",
    },

    /** Les signalements : gardes annulées et absences signalées (D-139). */
    signalements: {
      /** @relecture Surya — titre de la page. */
      titre: "Signalements",
      /** @relecture Surya — ce que la page montre, le litige (annulations-table), et où rembourser. */
      intro:
        "Chaque garde annulée par une famille, une professionnelle ou Berceo, et chaque absence signalée, la plus récente en premier. Une absence contestée est un litige : l'équipe Berceo décide. Les frais payés avant leur suppression ne sont jamais remboursés d'office : le remboursement se fait depuis la page des paiements.",
      /** @relecture Surya — colonnes. */
      colonnes: {
        date: "Signalé le",
        nuit: "Nuit",
        famille: "Famille",
        professionnelle: "Professionnelle",
        signalement: "Signalement",
        motif: "Motif",
        /** @relecture Surya — le délai qui s'est appliqué (annulations-back-office). */
        delai: "Délai",
        frais: "Frais",
        suivi: "Suivi",
      },
      /** @relecture Surya — filtres ; « Litige » montre les litiges traités ou non (annulations-back-office). */
      filtres: {
        "a-traiter": "À traiter",
        litige: "Litige",
        tous: "Tous",
      },
      /** @relecture Surya — ce qui s'est passé. */
      types: {
        annulation: {
          famille: "Annulée par la famille",
          professionnelle: "Annulée par la professionnelle",
          /** @relecture Surya — annulée par une fondatrice (annulations-back-office). */
          berceo: "Annulée par Berceo",
        },
        absence: {
          famille: "Absence de la famille signalée",
          professionnelle: "Absence de la professionnelle signalée",
        },
      },
      /** @relecture Surya — une absence, ou une garde annulée avant les motifs (annulations-delai-et-motif). */
      sansMotif: "Aucun motif",
      /** @relecture Surya — la note interne d'une annulation par Berceo (annulations-back-office). */
      note: "Note : {note}",
      /** @relecture Surya — le délai : les heures avant le début, et la ligne du tableau (annulations-back-office, Q1). */
      heuresAvant: "{n} h avant le début",
      apresDebut: "Après le début",
      verdicts: {
        dansLeDelai: "Dans le délai",
        horsDelai: "Hors délai",
      },
      sansDelai: "Sans objet",
      /** @relecture Surya — ce que sont devenus les frais (annulations-back-office). */
      resultats: {
        litige: "Litige : l'équipe Berceo décide",
        credit: "Devenus un crédit Berceo",
        geste: "Crédit offert par Berceo",
        conserves: "Conservés par Berceo",
        rembourses: "Remboursés",
        aRembourser: "À rembourser",
        aucun: "Aucuns frais",
      },
      /** @relecture Surya — l'absence a été contestée : la garde est en litige (annulations-table). */
      litige: "Litige : signalement contesté le {date}",
      /** @relecture Surya — le suivi. */
      marquer: "Marquer comme traité",
      traite: "Traité le {date} par {nom}",
      confirmation: {
        titre: "Marquer ce signalement comme traité ?",
        description:
          "Il quittera la liste des signalements à traiter. L'action est inscrite au journal et ne peut pas être annulée.",
        oui: "Oui, marquer comme traité",
        non: "Non, ne rien changer",
      },
      /** @relecture Surya — déjà traité par une autre personne. */
      erreur: "Ce signalement est déjà traité. Rechargez la page.",
      /** @relecture Surya — lien vers les paiements. */
      lienPaiements: "Voir les paiements",
      /** @relecture Surya — listes vides. */
      vide: "Aucun signalement à traiter.",
      videTous: "Aucun signalement.",
      /** @relecture Surya — aucun litige (annulations-back-office). */
      videLitige: "Aucun litige.",
    },

    /** La liste des communes et le lien à partager de chacune (JAM-361). */
    communes: {
      /** @relecture Surya — titre de la page. */
      titre: "Communes",
      /** @relecture Surya — ce que la page permet. */
      intro:
        "Chaque commune a sa page publique sur Berceo. Copiez son lien pour le partager dans vos publications.",
      /** @relecture Surya — la recherche. */
      recherche: "Rechercher une commune par nom ou code postal",
      rechercher: "Rechercher",
      effacer: "Effacer la recherche",
      /** @relecture Surya — ce que la liste montre. */
      ordre: "Les communes où interviennent le plus de professionnelles validées sont affichées en premier.",
      resultats: "Communes trouvées pour « {q} »",
      vide: "Aucune commune ne correspond à cette recherche.",
      /** @relecture Surya — colonnes. */
      colonnes: {
        commune: "Commune",
        codesPostaux: "Codes postaux",
        professionnelles: "Professionnelles validées",
        lien: "Lien à partager",
      },
      /** @relecture Surya — le lien à partager et ses actions. */
      copier: "Copier le lien",
      copierDe: "Copier le lien {commune}",
      copie: "Lien copié",
      echec: "Le lien n'a pas pu être copié. Sélectionnez-le pour le copier.",
      ouvrir: "Ouvrir la page publique",
      ouvrirDe: "Ouvrir la page publique {commune}",
      /** @relecture Surya — le code QR du lien à partager et ses deux téléchargements (JAM-361). */
      qr: {
        afficher: "Afficher le code QR {commune}",
        alt: "Code QR du lien de la page de {commune}",
        aide: "Le fichier SVG convient à l'impression. Le fichier PNG convient aux publications en ligne.",
        svg: "Télécharger en SVG",
        svgDe: "Télécharger le code QR {commune} en SVG",
        png: "Télécharger en PNG",
        pngDe: "Télécharger le code QR {commune} en PNG",
      },
    },

    /** La pagination des listes de l'administration. */
    pages: {
      /** @relecture Surya — pagination. */
      precedente: "Page précédente",
      suivante: "Page suivante",
      position: "Page {n} sur {total}",
      /** @relecture Surya — nom de la navigation entre les pages, pour les lecteurs d'écran. */
      libelle: "Pages",
    },
  },
});
