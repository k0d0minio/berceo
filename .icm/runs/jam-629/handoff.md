# Handoff jam-629

## Next action

Jamie répond à Q1 et Q2 dans le pull request #187 (ou sur le HUD), puis coche Spec approved, puis dit `build JAM-629`.

## How to test

Sur la preview, ouvrez `/inscription-famille` : une ligne sous les formules parle du code promo. Comme fondatrice, créez un code de 15 % sur « Codes promo » et vérifiez dans Stripe (mode test) que son coupon vaut seulement pour les produits famille. Payez une formule avec ce code et vérifiez la remise.

## Blockers

- Q1 et Q2 attendent une réponse.

## Do not touch

- `src/lib/frais-inscription/fees.ts` hors du test du Checkout : JAM-630 vient de le livrer.
