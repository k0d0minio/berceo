# Handoff jam-631

## Next action

Jamie coche **Spec approved**, puis dit `build JAM-631`. Les réponses Q1 à Q3 (Jamie, 2026-12-03, dans le chat) sont dans `spec.md`.

## How to test

Sur UAT, avec une famille de test : arrêter l'abonnement dans le portail Stripe de test, ou payer la formule « une nuit » et laisser passer la nuit réservée. La famille reçoit un seul mail de fin avec un lien vers « Votre abonnement ».

## Blockers

- Un vrai mail ne part qu'avec un domaine d'envoi vérifié pour Berceo (`EMAIL_FROM`, commentaire de J du 2026-12-01).

## Do not touch

- none
