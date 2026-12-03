# Handoff jam-629

## Next action

Jamie teste sur la preview, coche Ready to merge dans le pull request #187, puis dit `release JAM-629`.

## How to test

Comme fondatrice sur la preview, créez sur « Codes promo » un code de 15 % avec une date de fin, puis ouvrez son coupon dans Stripe (mode test) : il vaut seulement pour les quatre produits d'abonnement. Comme famille, payez un abonnement avec ce code et voyez la remise, puis ouvrez le paiement de la formule Une nuit : il n'a plus de champ de code.

## Acceptance criteria

- AC-1 de la demande : la ligne du code promo est sous les formules de `/inscription-famille` (vu sur la preview, 2026-12-03). À juger par l'opérateur.
- Coupon limité aux quatre abonnements : `promo-codes.test.ts`, CI vert. Le test sur Stripe reste à l'opérateur.
- Remise de 15 % sur un abonnement et dans la liste des abonnements : à l'opérateur.
- Aucun champ de code sur la formule Une nuit ni sur les frais des professionnelles : `promo-codes.test.ts`, CI vert.
- La ligne sur `/inscription-famille` : vue sur la preview (verify: agent), 2026-12-03.
- Produit illisible ou prix absent : aucun coupon, message générique : `promo-codes.test.ts`, CI vert.
- Run `ci` vert à ddc6488.

## Blockers

- none

## Do not touch

- none
