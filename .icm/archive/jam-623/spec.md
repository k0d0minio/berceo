# Spec: Supprimer les frais de service de 3%. Les abonnements suffisent du coté parents.

- ticket: JAM-623
- requests: JAM-623
- touches: src/lib/reservations/bookings.ts, src/lib/paiements/, src/app/(portail)/espace/famille/demandes/, src/app/(portail)/espace/famille/professionnelles/[id]/page.tsx, src/app/(portail)/espace/famille/reservations/, src/lib/gardes/, src/lib/credits/, src/components/credits/, src/components/gardes/, src/components/admin/, src/app/(portail)/admin/, src/content/tarifs.ts, src/content/faq.ts, src/content/demandes.ts, src/content/paiement.ts, src/content/gardes.ts, src/content/credits.ts, src/content/emails.ts, src/content/admin.ts, src/content/vitrine.test.ts, README.md, CLAUDE.md
- complexity: complex

## Problem

La cliente demande de supprimer les frais de service de 3 % : « Les abonnements suffisent du coté parents ». Elle l'a confirmé par écrit le 2026-11-28. Aujourd'hui, ces frais ne sont pas qu'un texte. Le clic « Accepter » sur une réponse ne réserve rien : la réservation se fait seulement quand la famille a payé les frais par Stripe Checkout (D-102). Les crédits Berceo sont des crédits de ces frais, et les annulations et les absences transforment les frais en crédit, les gardent ou les remboursent.

## Proposed change

Jamie, 2026-12-01 : les frais sont retirés du système, pas seulement de leur mention. Aucune famille ne paie de frais de service.

- **La réservation.** La famille accepte une réponse et la garde est réservée tout de suite. Aucune page Stripe, aucun récapitulatif des frais. Une demande régulière (série) suit la même règle : chaque nuit acceptée est réservée tout de suite. Les règles de l'acceptation restent : professionnelle validée, demande ouverte, nuit à venir, horaire proposé à jour (JAM-306), une seule réservation par demande et par nuit.
- **Les textes.** Aucune page, aucun e-mail et aucun écran ne parle plus des frais de service ni des 3 %. Cela couvre « Tarifs », la FAQ, la demande, l'acceptation, la garde, l'annulation, l'absence, les e-mails et le back-office. Les phrases nouvelles portent `@relecture` pour Surya.
- **Les crédits (Q1, Jamie 2026-12-01).** les crédits quittent l'application. La famille ne voit plus « Mes crédits ». Les fondatrices ne voient plus « Crédits » et n'accordent plus de crédit. Aucune annulation ni absence ne crée un crédit. Les lignes de la base restent.
- **Les annulations et les absences (Q2, Jamie 2026-12-01).** l'annulation, le signalement d'absence, la contestation et le litige restent, sans effet sur de l'argent.
- **Les paiements passés (Q3, Jamie 2026-12-01).** la page des fondatrices « Paiements » reste pour les paiements passés, avec leurs montants enregistrés et le bouton de remboursement. Aucun nouveau paiement de frais n'est créé.
- **La page « Tarifs » (Q4, Jamie 2026-12-01).** le bloc « Les frais de service » disparaît. Le prix tient en deux éléments : l'abonnement et le tarif de la professionnelle.
- **Les règles du dépôt.** `CLAUDE.md` et `vitrine.test.ts` ne citent plus 3 % parmi les prix permis. `README.md` décrit la réservation sans frais.

## Acceptance criteria

- [ ] JAM-623#AC-1: WHEN a person opens / THE TARIFS SHALL Supprimer les frais de service de 3%. Les abonnements suffisent du coté parents. Merci ! (verify: agent)
- [ ] Sur UAT, une famille abonnée accepte une réponse : la garde apparaît dans « Mes réservations » sans aucune page Stripe. (verify: operator)
- [ ] Sur UAT, une famille accepte une nuit d'une demande régulière : la nuit est réservée sans aucune page Stripe. (verify: operator)
- [ ] Aucun fichier de `src/content/` ne contient « frais de service », « 3 % » ou « 3 % », sauf les mots du back-office qui nomment les paiements passés. (verify: CI)
- [ ] La page « Tarifs » ne montre plus le bloc « Les frais de service ». (verify: agent)
- [ ] Une annulation ou une absence ne crée aucun crédit, et ses écrans et ses e-mails ne parlent pas de frais. (verify: CI)
- [ ] La page « Paiements » du back-office montre encore les paiements passés avec leurs montants enregistrés. (verify: operator)
- [ ] Le run n'ajoute aucune migration dans `drizzle/`. (verify: CI)

## Out of scope

- Les frais d'inscription des professionnelles (JAM-630). Ce run ne change pas le webhook Stripe ni `src/db/schema.ts`.
- Les abonnements, la nuit à 14,75 € et les codes promo : rien ne change.
- La suppression des tables `payments`, `credits` et de leurs colonnes. Une autre tâche peut les retirer plus tard.
- L'étiquette de la page « Tarifs » (JAM-627), qui attend ce run.
- `src/app/globals.css` et `src/content/accueil.ts`.

## Open questions

- Les questions Q1 à Q4 ont leurs réponses (Jamie, 2026-12-01, dans le chat).
- Le chevauchement avec JAM-630 : si JAM-630 change `src/lib/paiements/`, le second run fusionne `main` avant son build.
