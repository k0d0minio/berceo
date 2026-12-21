import { catalogue } from "./locale";

/**
 * Transactional e-mails. The guide ("Les e-mails") sets the shape: a clear
 * subject, "Bonjour [Prénom],", two to four sentences, one action, signed
 * "L'équipe Berceo" and never "Cordialement". Entries without a tag are the
 * guide's, verbatim; `@relecture` entries are ours and wait for Surya.
 * Never a word about insurance (D-8). `{prenom}` is filled with `fill()`.
 */
export const emails = catalogue({
  fr: {
    layout: {
      salutation: "Bonjour {prenom},",
      /** @relecture Surya — salutation quand le prénom n'est pas encore connu. */
      salutationSansPrenom: "Bonjour,",
      signature: "L'équipe Berceo",
      /** @relecture Surya — repli sous le bouton. */
      lienTexte: "Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :",
      /** @relecture Surya — pied de l'e-mail. */
      pied: "Vous recevez cet e-mail parce qu'un compte Berceo est associé à cette adresse.",
    },

    /** Le message d'une fondatrice depuis le back-office (back-office-admin, D-138). */
    contact: {
      /** @relecture Surya — sous le message écrit par l'équipe, la réponse part à son adresse. */
      repondre: "Pour nous répondre, répondez simplement à cet e-mail.",
    },

    bienvenueFamille: {
      objet: "Bienvenue sur Berceo, {prenom} 🤍",
      corps:
        "Votre compte est créé. Vous pouvez désormais accéder aux profils de nos professionnelles et publier votre première demande de garde. Prenez le temps de vous reposer, c'est pour ça qu'on est là.",
      cta: "Publier ma première demande",
    },

    /** La validation du profil professionnel (le guide, verbatim, D-8 : aucune mention d'assurance). */
    profilValide: {
      objet: "Votre profil Berceo est activé",
      corps:
        "Votre dossier a été vérifié. Votre profil est maintenant visible et vous pouvez accéder aux demandes de garde dans votre zone. Bienvenue dans le réseau.",
      cta: "Voir les demandes disponibles",
    },

    /** La réception du dossier, juste après son envoi. */
    dossierRecu: {
      /** @relecture Surya — objet de l'e-mail de réception du dossier. */
      objet: "Votre dossier Berceo est bien reçu",
      /** @relecture Surya — corps de l'e-mail de réception du dossier. */
      corps:
        "Nous avons bien reçu votre dossier. Nous le vérifions dans les 24 heures ouvrables et vous écrivons dès que votre profil est activé.",
      /** @relecture Surya — bouton vers l'espace. */
      cta: "Voir mon espace",
    },

    /** L'avis envoyé avant une nouvelle version des déclarations (scripts/send-declarations-notice.ts). {resume} est le résumé des changements. */
    avisDeclarations: {
      /** @relecture Surya — objet de l'avis. */
      objet: "Berceo met à jour ses déclarations",
      /** @relecture Surya — premier paragraphe de l'avis. */
      corps:
        "Berceo met à jour les déclarations que chaque professionnelle accepte. Ce qui change : {resume}.",
      /** @relecture Surya — second paragraphe de l'avis. */
      suite:
        "À votre prochaine connexion, Berceo vous demandera de confirmer votre statut et ces déclarations, puis d'accepter la charte ; votre profil reste tel qu'il est. Vos gardes des prochaines 24 heures restent accessibles en attendant.",
      /** @relecture Surya — mot avant la signature de l'avis. */
      merci: "Merci,",
    },

    /** Le rappel d'une inscription restée en brouillon (JAM-941). {etape} est le titre de l'étape où elle s'est arrêtée. */
    relanceInscription: {
      /** @relecture Surya — objet du rappel d'inscription. */
      objet: "Votre inscription Berceo vous attend",
      /** @relecture Surya — corps du rappel d'inscription. */
      corps:
        "Votre inscription n'est pas terminée. Vos réponses sont enregistrées : il vous reste l'étape « {etape} ». Reprenez là où vous vous êtes arrêtée.",
      /** @relecture Surya — bouton vers l'inscription. */
      cta: "Reprendre mon inscription",
    },

    /**
     * La demande de complément. Le corps est celui du guide, sans l'adresse de
     * contact que Berceo n'a pas encore (D-51). {motif} est le motif des fondatrices.
     */
    complementDemande: {
      /** @relecture Surya — objet de l'e-mail de demande de complément. */
      objet: "Votre dossier Berceo : un complément est nécessaire",
      corps:
        "Nous avons bien reçu votre dossier. Pour finaliser votre inscription, nous avons besoin d'un complément : {motif}.",
      /** @relecture Surya — la dernière phrase du guide, sans « à l'adresse [email] ou » (D-51). */
      suite: "Merci de nous transmettre ce document via votre espace personnel.",
      /** @relecture Surya — bouton vers le dossier. */
      cta: "Compléter mon dossier",
    },

    /** Le refus. Le corps est celui du guide, sans la phrase de contact (D-51). */
    profilRefuse: {
      /** @relecture Surya — objet de l'e-mail de refus. */
      objet: "Votre dossier Berceo",
      corps:
        "Nous avons examiné votre dossier avec attention. Malheureusement, nous ne sommes pas en mesure d'activer votre profil pour la raison suivante : {motif}.",
      /** @relecture Surya — bouton vers l'espace. */
      cta: "Voir mon espace",
    },

    /** La suspension par l'équipe, avec son motif. Pas de bouton : la personne ne peut plus se connecter. */
    compteSuspendu: {
      /** @relecture Surya — objet de l'e-mail de suspension. */
      objet: "Votre compte Berceo est suspendu",
      /** @relecture Surya — le motif donné par l'équipe. */
      corps:
        "Nous avons suspendu votre compte Berceo pour la raison suivante : {motif}. Votre profil n'est plus visible et vous ne pouvez plus vous connecter.",
      /** @relecture Surya — comment contester. */
      contester: "Si vous pensez qu'il s'agit d'une erreur, répondez simplement à cet e-mail.",
    },

    demandeUrgente: {
      /** @relecture Surya — objet de l'e-mail d'une demande urgente, envoyé tout de suite (D-61). */
      objet: "Demande urgente à {commune} pour le {date}",
      /** @relecture Surya — corps : la nuit et les enfants. */
      corps: "Une famille de {commune} cherche une professionnelle pour la nuit du {nuit}. {enfants}.",
      /** @relecture Surya — l'invitation à répondre vite. */
      appel: "Si vous êtes disponible, consultez la demande dès que possible.",
      cta: "Voir les demandes disponibles",
    },

    resumeDemandes: {
      /** @relecture Surya — objet du résumé quotidien, une seule demande (D-61). */
      objetUne: "Une nouvelle demande de garde dans votre zone",
      /** @relecture Surya — objet du résumé quotidien, plusieurs demandes. */
      objet: "{n} nouvelles demandes de garde dans votre zone",
      /** @relecture Surya — introduction, une seule demande. */
      introUne: "Une nouvelle demande a été publiée dans les communes où vous intervenez.",
      /** @relecture Surya — introduction, plusieurs demandes. */
      intro: "{n} nouvelles demandes ont été publiées dans les communes où vous intervenez.",
      /** @relecture Surya — une ligne par demande. */
      ligne: "{commune}, nuit du {nuit}. {enfants}.",
      /** @relecture Surya — une ligne pour des nuits régulières (demande-nuits-regulieres). */
      ligneSerie: "{commune}, {n} nuits régulières {horaire} : {dates}. {enfants}.",
      cta: "Voir les demandes disponibles",
    },

    /**
     * Nouvelle candidature (famille), le guide verbatim, un point ajouté à la fin
     * du corps. {profession} est écrite en minuscules au milieu de la phrase.
     */
    nouvelleReponse: {
      objet: "{prenom} a répondu à votre demande",
      corps: "{prenom}, {profession}, a postulé pour votre garde du {date}. Consultez son profil et confirmez votre choix.",
      cta: "Voir le profil de {prenom}",
      /** @relecture Surya — sa réponse propose une autre heure de début (JAM-306). */
      horaireAdapte:
        "{prenom} propose une autre heure de début. Vous la verrez sur sa réponse, et vous l'acceptez ou non au moment de réserver.",
    },

    /**
     * @relecture Surya — la professionnelle a modifié ou retiré l'heure de début
     * qu'elle proposait, sans retirer sa réponse (JAM-349). Une ligne par nuit
     * modifiée : l'heure demandée, l'heure proposée et la fin de la garde.
     */
    horaireModifie: {
      objet: "{prenom} a modifié l'heure de début proposée",
      /** Une demande d'une nuit. */
      corps: "{prenom} a modifié l'heure de début de sa réponse pour votre garde du {date}.",
      /** Une demande régulière : les nuits modifiées suivent, une par ligne. */
      corpsSerie: "{prenom} a modifié l'heure de début de sa réponse pour votre demande régulière.",
      ligne: "Début à {propose} au lieu de {demande}. Fin de la garde à {fin}.",
      /** Elle a retiré sa proposition : elle commence à l'heure demandée. */
      ligneRetiree: "{prenom} peut maintenant commencer à l'heure demandée, {demande}. Fin de la garde à {fin}.",
      ligneNuit: "Nuit du {date} : début à {propose} au lieu de {demande}, fin de la garde à {fin}.",
      ligneNuitRetiree: "Nuit du {date} : début à l'heure demandée, {demande}, fin de la garde à {fin}.",
      /** Seulement quand une heure proposée reste : la famille l'accepte ou non. */
      accepter: "Vous acceptez ou non cet horaire au moment de réserver.",
      cta: "Voir la réponse de {prenom}",
    },

    /** Confirmation de réservation (famille), le guide sans sa phrase sur l'assurance (D-8, D-78). */
    reservationFamille: {
      objet: "Votre garde du {date} est confirmée ✓",
      corps: "Tout est prêt. {prenom} sera chez vous le {date} à partir de {heure}. L'adresse lui a été transmise.",
      /** @relecture Surya — une demande régulière dont les nuits ne commencent pas toutes à la même heure (JAM-351). */
      corpsNuits: "Tout est prêt. {prenom} sera chez vous {nuits}. L'adresse lui a été transmise.",
      /** @relecture Surya — une nuit de cette liste, avec son heure de début (JAM-351). */
      nuit: "le {date} à partir de {heure}",
      cta: "Voir les détails de ma réservation",
    },

    /** @relecture Surya — une garde payée avant JAM-623 n'a pas pu être réservée, la somme est remboursée (D-103). */
    remboursementFamille: {
      objet: "Votre garde du {date} n'a pas pu être confirmée",
      corps:
        "Votre paiement est arrivé alors que la demande ou la réponse de la professionnelle avait changé. La garde du {date} n'a donc pas pu être réservée.",
      remboursement: "La somme de {montant} vous est intégralement remboursée.",
      /** @relecture Surya — la part payée par crédit revient au crédit, jamais sur une carte (credits-au-paiement). */
      credit: "La part réglée avec votre crédit Berceo, {credit}, revient à votre crédit.",
      cta: "Voir ma demande",
    },

    /** @relecture Surya — le renouvellement de l'abonnement a échoué, 7 jours de grâce (abonnements-espace-echec-paiement). */
    abonnementImpaye: {
      objet: "Le renouvellement de votre abonnement n'a pas abouti",
      corps:
        "Le paiement du renouvellement de votre formule {formule} n'a pas abouti.",
      delai:
        "Votre abonnement reste actif jusqu'au {date} : sans paiement d'ici là, la publication de demandes et l'accès aux profils complets seront suspendus. Vos gardes confirmées sont maintenues.",
      regler: "Régler maintenant",
      voir: "Voir mon abonnement",
      carte: "Vous pouvez aussi changer de moyen de paiement depuis « Votre abonnement ».",
    },

    /** La carte cadeau reçue (JAM-961) : le code, la formule, la fin de validité, un seul bouton. */
    carteCadeau: {
      /** @relecture Surya — objet. */
      objet: "Une carte cadeau Berceo pour vous",
      /** @relecture Surya — qui l'offre, et la formule. */
      corps: "{acheteur} vous offre la formule {formule} de Berceo.",
      /** @relecture Surya — le message de l'acheteur, entre guillemets. */
      message: "Son message : « {message} »",
      /** @relecture Surya — le code, affiché sous cette phrase. */
      code: "Voici votre code, à usage unique :",
      /** @relecture Surya — la date de fin de validité. */
      validite: "Il est valable jusqu'au {date}. Saisissez-le sur la page de paiement de Stripe, quand vous choisissez cette formule.",
      /** @relecture Surya — bouton. */
      cta: "Créer mon compte famille",
    },

    /** La copie pour l'acheteur d'une carte cadeau : la formule, l'adresse de la personne, la fin de validité, sans le code. */
    carteCadeauCopie: {
      /** @relecture Surya — objet. */
      objet: "Votre carte cadeau Berceo est partie",
      /** @relecture Surya — la formule et l'adresse du destinataire. */
      corps: "Votre carte cadeau, formule {formule}, est partie par e-mail à {destinataire}.",
      /** @relecture Surya — la fin de validité. */
      validite: "Elle est valable jusqu'au {date}.",
    },

    /** La fin d'un abonnement ou de la formule Une nuit (JAM-631) : un e-mail, une fois, pour inviter à reprendre une formule. */
    finFormule: {
      /** @relecture Surya — objet, l'abonnement est terminé. */
      objetAbonnement: "Votre abonnement Berceo est terminé",
      /** @relecture Surya — l'abonnement est terminé. */
      corpsAbonnement:
        "Votre formule {formule} est terminée. Vos gardes passées et vos conversations restent disponibles dans votre espace.",
      /** @relecture Surya — objet, la formule Une nuit est terminée. */
      objetNuit: "Votre formule Une nuit est terminée",
      /** @relecture Surya — la nuit de la formule Une nuit est passée. */
      corpsNuit:
        "Votre nuit avec Berceo est passée et votre formule Une nuit est terminée. Nous espérons qu'elle vous a permis de vous reposer.",
      /** @relecture Surya — l'invitation à reprendre une formule. */
      reprendre:
        "Quand vous en aurez besoin, choisissez une nouvelle formule pour publier vos demandes et accéder aux profils complets des professionnelles.",
      /** @relecture Surya — bouton. */
      cta: "Choisir une formule",
      /** @relecture Surya — pied, le lien pour ne plus recevoir ces e-mails. */
      arret: "Vous ne souhaitez plus recevoir les e-mails de fin de formule :",
      /** @relecture Surya — le lien du pied. */
      arretLien: "Ne plus recevoir ces mails",
    },

    /** Confirmation de réservation (professionnelle), le guide ; « Bonne nuit ! » perd son point d'exclamation (D-78). */
    reservationProfessionnelle: {
      objet: "Garde confirmée : {date} chez {prenomFamille}",
      /** @relecture Surya — « Bonne nuit. » au lieu de « Bonne nuit ! » (D-78). */
      corps:
        "Votre garde du {date} est confirmée. L'adresse et les coordonnées de la famille vous ont été transmises. Bonne nuit.",
      cta: "Voir les détails de la garde",
    },

    /**
     * @relecture Surya — le « Rappel cadre plateforme » (D-111), d'après la consigne du guide pour
     * la page Tarifs (« Rappeler que la rémunération de la professionnelle se fait directement.
     * Berceo est un intermédiaire. »), sans mention d'assurance (D-8). Sous le bouton des deux
     * confirmations et des deux rappels, et nulle part ailleurs.
     */
    /** @relecture Surya — avant la dernière date d'une liste : « 02/11/2026, 05/11/2026 et 09/11/2026 ». */
    et: "et",

    cadre:
      "Berceo est un intermédiaire : la rémunération de la professionnelle se fait directement entre vous, après la garde.",

    /** La famille a annulé la garde : à la professionnelle (D-105). */
    annulationParFamille: {
      /** @relecture Surya — objet. */
      objet: "Garde du {date} annulée",
      /** @relecture Surya — corps. */
      corps: "{prenomFamille} a annulé la garde du {date}. Vous n'êtes plus attendue cette nuit-là.",
      /** @relecture Surya — bouton vers ses gardes. */
      cta: "Voir mes gardes",
    },

    /** La professionnelle a annulé la garde : à la famille (D-105). */
    annulationParProfessionnelle: {
      /** @relecture Surya — objet. */
      objet: "Votre garde du {date} est annulée",
      /** @relecture Surya — corps. */
      corps: "{prenom} a annulé la garde du {date}.",
      /** @relecture Surya — la suite : republier (D-107). */
      suite: "Vous pouvez republier votre demande depuis votre réservation pour trouver une autre professionnelle.",
      /** @relecture Surya — bouton vers la réservation. */
      cta: "Voir ma réservation",
    },

    /**
     * @relecture Surya — l'équipe Berceo a annulé la garde (annulations-back-office) : aux deux
     * parties, sans le motif, qui reste interne. La famille lit la republication tant que la
     * nuit n'a pas commencé.
     */
    annulationParBerceo: {
      objet: "Votre garde du {date} est annulée",
      famille: "L'équipe Berceo a annulé votre garde du {date} avec {prenom}.",
      professionnelle: "L'équipe Berceo a annulé la garde du {date} chez {prenomFamille}. Vous n'êtes plus attendue cette nuit-là.",
      suite: "Vous pouvez republier votre demande depuis votre réservation pour trouver une autre professionnelle.",
      ctaFamille: "Voir ma réservation",
      ctaProfessionnelle: "Voir mes gardes",
    },

    /** Une absence signalée : à la partie déclarée absente (D-106). */
    absence: {
      /** @relecture Surya — objet. */
      objet: "Une absence a été signalée pour la garde du {date}",
      /** @relecture Surya — corps : qui l'a signalée, et la suite. */
      corps:
        "{prenom} nous a signalé votre absence lors de la garde du {date}. La garde est enregistrée comme annulée et l'équipe Berceo va examiner la situation.",
      /** @relecture Surya — la contestation, pendant 24 heures (annulations-table). */
      contestation:
        "Si ce signalement est inexact, vous pouvez le contester depuis la garde pendant 24 heures. L'équipe Berceo examinera alors la situation.",
      /** @relecture Surya — bouton vers la garde. */
      cta: "Voir la garde",
    },

    /** Le rappel de la veille (D-108) : à la famille. */
    rappelFamille: {
      /** @relecture Surya — objet. */
      objet: "Rappel : votre garde du {date}",
      /** @relecture Surya — corps. */
      corps: "{prenom} sera chez vous demain, le {date}, à partir de {heure}.",
      /** Guide — le bouton de la confirmation de réservation (famille). */
      cta: "Voir les détails de ma réservation",
    },

    /** Le rappel de la veille (D-108) : à la professionnelle. */
    rappelProfessionnelle: {
      /** @relecture Surya — objet. */
      objet: "Rappel : votre garde du {date} chez {prenomFamille}",
      /** @relecture Surya — corps. */
      corps: "Vous êtes attendue demain, le {date}, à partir de {heure}, chez {prenomFamille}.",
      /** Guide — le bouton de la confirmation de réservation (professionnelle). */
      cta: "Voir les détails de la garde",
    },

    /** Guide — « Demande d'avis post-garde (famille) », verbatim (avis-etoiles, D-120). */
    avisFamille: {
      objet: "Votre garde avec {prenom} est terminée : partagez votre retour",
      corps:
        "La garde de {prenom} s'est terminée. Votre retour nous aide à maintenir la qualité du réseau Berceo. Cela prend moins de 2 minutes.",
      cta: "Laisser un avis",
    },

    /** La demande d'avis à la professionnelle (avis-etoiles, D-120), sur le modèle de celle de la famille. */
    avisProfessionnelle: {
      /** @relecture Surya — objet. */
      objet: "Votre garde chez {prenomFamille} est terminée : partagez votre retour",
      /** @relecture Surya — corps. */
      corps:
        "Votre garde du {date} chez {prenomFamille} s'est terminée. Votre retour nous aide à maintenir la qualité du réseau Berceo. Cela prend moins de 2 minutes.",
      /** Guide — le bouton de la demande d'avis (famille). */
      cta: "Laisser un avis",
    },

    /** @relecture Surya — le délai pour donner son avis (D-117), sous le bouton des deux demandes d'avis. */
    avisDelai: "Vous pouvez donner votre avis pendant 14 jours.",

    /** Une réponse déclinée : une autre professionnelle choisie, la demande republiée ou annulée (D-70, D-76). */
    nonRetenue: {
      /** @relecture Surya — objet. */
      objet: "Votre disponibilité pour la garde du {date}",
      /** @relecture Surya — corps : la famille a fait un autre choix ou la demande est close. */
      corps:
        "La famille de {commune} a fait un autre choix pour la nuit du {nuit}, ou sa demande n'est plus ouverte. Merci pour votre disponibilité.",
      /** @relecture Surya — la suite. */
      suite: "D'autres demandes vous attendent peut-être dans votre zone.",
      cta: "Voir les demandes disponibles",
    },

    /** Une demande envoyée en priorité à une professionnelle (D-71). Aucun nom de famille. */
    prioritaire: {
      /** @relecture Surya — objet. */
      objet: "Une famille vous envoie sa demande en priorité",
      /** @relecture Surya — corps : la nuit et les enfants. */
      corps: "Une famille de {commune} vous a choisie pour la nuit du {nuit}. {enfants}.",
      /** @relecture Surya — corps pour des nuits régulières (demande-nuits-regulieres). */
      corpsSerie: "Une famille de {commune} vous a choisie pour {n} nuits régulières {horaire} : {dates}. {enfants}.",
      /** @relecture Surya — une seule réponse pour toutes les nuits (JAM-302). */
      toutesLesNuits: "Vous répondez une seule fois, pour toutes les nuits de la demande.",
      /** @relecture Surya — la demande reste visible des autres (le guide, « La mise en relation »). */
      suite:
        "Sa demande reste visible des autres professionnelles de sa zone jusqu'à ce qu'elle confirme une réservation.",
      /** @relecture Surya — bouton vers la liste. */
      cta: "Voir la demande",
    },

    /** Un nouveau message dans la conversation (messagerie, D-90) : un avis, jamais le texte du message. */
    nouveauMessage: {
      /** @relecture Surya — objet, avec le prénom de qui a écrit. */
      objet: "{prenom} vous a écrit",
      /** @relecture Surya — corps : qui, et pour quelle garde. */
      corps: "{prenom} vous a écrit au sujet de la garde du {date}. Vous pouvez lui répondre sur Berceo.",
      /** @relecture Surya — bouton vers la conversation. */
      cta: "Lire le message",
    },

    verification: {
      /** @relecture Surya — objet de l'e-mail de vérification. */
      objet: "Confirmez votre adresse e-mail",
      /** @relecture Surya — corps de l'e-mail de vérification. */
      corps:
        "Votre compte Berceo est presque prêt. Confirmez votre adresse e-mail pour activer votre accès.",
      /** @relecture Surya — bouton de l'e-mail de vérification. */
      cta: "Confirmer mon adresse",
      /** @relecture Surya — mention pour qui n'a rien demandé. */
      ignorer: "Si vous n'avez pas créé de compte sur Berceo, ignorez simplement cet e-mail.",
    },

    /** The sign-in code of a professional or a founder (comptes-2fa). No button: the code is the action. */
    codeConnexion: {
      /** @relecture Surya — objet de l'e-mail du code. */
      objet: "Votre code de connexion Berceo",
      /** @relecture Surya — la phrase avant le code. */
      corps: "Vous venez de saisir votre mot de passe sur Berceo. Voici votre code de connexion :",
      /** @relecture Surya — la durée de vie du code et de la confiance accordée à l'appareil. */
      validite: "Ce code reste valable 10 minutes. Une fois saisi, il ne vous sera plus demandé sur cet appareil pendant 30 jours.",
      /** @relecture Surya — mention pour qui n'a rien demandé : le mot de passe a été saisi. */
      ignorer:
        "Si vous n'êtes pas à l'origine de cette connexion, changez votre mot de passe sans attendre depuis « Mot de passe oublié ».",
    },

    reinitialisation: {
      /** @relecture Surya — objet de l'e-mail de réinitialisation. */
      objet: "Choisissez un nouveau mot de passe",
      /** @relecture Surya — corps de l'e-mail de réinitialisation. */
      corps:
        "Vous avez demandé à changer votre mot de passe. Ce lien vous permet d'en choisir un nouveau.",
      /** @relecture Surya — bouton de l'e-mail de réinitialisation. */
      cta: "Choisir un nouveau mot de passe",
      /** @relecture Surya — mention pour qui n'a rien demandé. */
      ignorer:
        "Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail : votre mot de passe reste inchangé.",
    },
  },
});
