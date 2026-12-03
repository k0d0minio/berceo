# Spec: Mails automatiques à la fin d'un abonnement et de la formule « une nuit »

- ticket: JAM-631
- requests: JAM-631
- touches: src/db/schema.ts, drizzle/, src/lib/abonnements/, src/lib/email/templates.ts, src/content/emails.ts, src/app/api/cron/, .github/workflows/, src/app/(public)/, CLAUDE.md, README.md
- complexity: standard

## Problem

La cliente veut des mails automatiques quand un abonnement se termine, aussi pour la formule « une nuit ». Le but est que les familles reprennent une formule. Elle veut aussi un mail après chaque nuit pour l'avis, sans trop de mails. Aujourd'hui, la demande d'avis après chaque garde existe déjà (avis-etoiles), mais Berceo n'envoie aucun mail à la fin d'un abonnement ou de la formule « une nuit ».

## Proposed change

- Quand l'abonnement d'une famille se termine (arrêt dans le portail Stripe, ou paiement non réglé après les 7 jours de grâce), la famille reçoit un mail. Le mail dit que l'abonnement est terminé et donne un lien vers « Votre abonnement » pour reprendre une formule.
- Quand la nuit de la formule « une nuit » est terminée, la famille reçoit la demande d'avis comme aujourd'hui, puis le mail de fin le lendemain matin, avec le même lien (Q1, Jamie, 2026-12-03).
- Pas de rappel avant la fin d'un abonnement arrêté : un seul mail, le jour de la fin (Q2, Jamie, 2026-12-03).
- Chaque mail de fin a un lien « Ne plus recevoir ces mails ». Après un clic, Berceo n'envoie plus de mail de fin à cette famille. Les autres mails (réservations, avis, compte) continuent (Q3, Jamie, 2026-12-03).
- La demande d'avis après chaque garde reste comme aujourd'hui, pour toutes les familles et les professionnelles.
- Pour limiter les mails : un seul mail de fin pour chaque abonnement et chaque formule « une nuit ». Aucun mail de fin si la famille a déjà une nouvelle formule active au moment de l'envoi. Aucun mail à un compte suspendu ou supprimé.
- Un envoi planifié (GitHub Actions, comme la demande d'avis) trouve les fins et envoie les mails. Un envoi répété n'envoie jamais un mail deux fois.
- Les textes sont nouveaux, en fr-BE, avec `@relecture` pour Surya. Aucun prix, aucun code promo dans les mails.

## Acceptance criteria

- [ ] JAM-631#AC-1: WHEN a person opens /inscription-famille THE Inscription famille : garde de nuit pour votre bébé SHALL pourrais-tu générer des mails automatiques qui seront envoyés lorsque chaque abonnement se termine y compris celui de un (verify: operator)
- [ ] Sur UAT, une famille de test arrête son abonnement dans le portail Stripe (mode test). À la fin de la période, elle reçoit un seul mail « abonnement terminé » avec un lien vers « Votre abonnement ». (verify: operator)
- [ ] Sur UAT, une famille de test paie la formule « une nuit », réserve une garde, et la nuit se termine. Elle reçoit la demande d'avis après la nuit, puis le mail de fin le lendemain matin. (verify: operator)
- [ ] Sur UAT, la famille de test clique « Ne plus recevoir ces mails » dans un mail de fin. Une page confirme le choix, et elle ne reçoit plus de mail de fin. (verify: operator)
- [ ] Un abonnement terminé ou une formule « une nuit » utilisée donne au plus un mail de fin, même si l'envoi planifié tourne deux fois. (verify: CI)
- [ ] Aucun mail de fin ne part si la famille a un abonnement actif ou une formule « une nuit » ouverte au moment de l'envoi, ni à un compte suspendu ou supprimé, ni à une famille qui a choisi « Ne plus recevoir ces mails ». (verify: CI)
- [ ] Les mails de fin n'ont ni `!`, ni `…`, ni `—`, ni prix (test des modèles de mail). (verify: CI)
- [ ] Le run `ci` du pull request est vert. (verify: CI)

## Out of scope

- Le domaine d'envoi de Berceo et la variable `EMAIL_FROM` (commentaire de J du 2026-12-01). Ce run utilise l'envoi qui existe. Un mail réel ne part qu'avec un domaine vérifié.
- Un changement de la demande d'avis après la garde (textes, moment, rappels).
- Un code promo ou une offre de retour dans les mails.
- Des mails aux professionnelles sur les abonnements.
- Un rappel avant la fin d'un abonnement arrêté (Q2).
- Les frais payés avant JAM-623 et les crédits.

## Open questions

- Pendant les tests, aucun mail ne part vers une vraie personne : seulement les comptes de test sur UAT.
