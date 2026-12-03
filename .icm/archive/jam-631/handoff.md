# Handoff jam-631

## Next action

Jamie teste sur la preview ou sur UAT, coche **Ready to merge**, puis dit `release JAM-631`.

## How to test

Avec une famille de test en mode test Stripe, arrêtez son abonnement dans le portail, ou payez la formule Une nuit et laissez passer la nuit réservée. Dans l'heure (ou le lendemain à 10h pour Une nuit), la famille reçoit un seul mail de fin avec le bouton « Choisir une formule ». Le lien « Ne plus recevoir ces mails » au pied du mail ouvre une page avec un bouton, et après le clic plus aucun mail de fin ne part.

## Acceptance criteria

- JAM-631#AC-1 : à vérifier par Jamie (verify: operator).
- Abonnement terminé, un seul mail : à vérifier par Jamie sur UAT.
- Formule Une nuit, demande d'avis puis mail le lendemain matin : à vérifier par Jamie sur UAT.
- Lien « Ne plus recevoir ces mails » : à vérifier par Jamie sur UAT.
- Au plus un mail par fin : tenu par la réservation `end_email_sent_at` et la clé d'idempotence. CI vert, sans test de base de données.
- Pas de mail si la famille a une formule active, un compte suspendu ou supprimé, ou a refusé ces mails : tenu par le SQL de `end-emails.ts`. CI vert, sans test de base de données.
- Pas de `!`, `…`, `—` ni prix dans les mails : `templates.test.ts`, CI vert.
- Run `ci` vert : oui, à 2d51917.

## Blockers

- Un vrai mail ne part qu'avec un domaine d'envoi vérifié pour Berceo (`EMAIL_FROM`, commentaire de J du 2026-12-01).
- Le workflow `fin-formules.yml` tourne seulement depuis `main` : les mails ne partent pas depuis la preview. Pour tester avant la fusion, appelez `POST /api/cron/fin-formules` avec `CRON_SECRET`.

## Do not touch

- none

## Notes

- Migration `0042_end-emails.sql`. Elle marque comme envoyés les abonnements déjà terminés. Une fin de plus de 3 jours ne donne aucun mail.
- Un abonnement impayé se termine quand Stripe l'annule (réglages de relance de Stripe), pas à la fin des 7 jours de grâce.
