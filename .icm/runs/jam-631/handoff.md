# Handoff jam-631

## Next action

Jamie répond à Q1, Q2 et Q3 sur le HUD, puis dit `new JAM-631`. La session met les réponses dans `spec.md`. Ensuite Jamie coche **Spec approved** et dit `build JAM-631`.

## How to test

Sur UAT, avec une famille de test : arrêter l'abonnement dans le portail Stripe de test, ou payer la formule « une nuit » et laisser passer la nuit réservée. La famille reçoit un seul mail de fin avec un lien vers « Votre abonnement ».

## Blockers

- Les questions Q1 à Q3 attendent une réponse.
- Un vrai mail ne part qu'avec un domaine d'envoi vérifié pour Berceo (`EMAIL_FROM`, commentaire de J du 2026-12-01).

## Do not touch

- none
