# Handoff jam-629

## Next action

Jamie coche Spec approved dans le pull request #187, puis dit `build JAM-629`. Q1 et Q2 ont leur réponse (2026-12-03).

## How to test

Sur la preview, ouvrez `/inscription-famille` : une ligne sous les formules parle du code promo. Comme fondatrice, créez un code de 15 % sur « Codes promo » et vérifiez dans Stripe (mode test) que son coupon vaut seulement pour les produits famille. Payez un abonnement avec ce code, et vérifiez que le Checkout de la formule une nuit n'a plus de champ de code et vérifiez la remise.

## Blockers

- none

## Do not touch

- `src/lib/frais-inscription/fees.ts` hors du test du Checkout : JAM-630 vient de le livrer.
