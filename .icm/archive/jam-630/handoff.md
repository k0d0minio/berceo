# Handoff jam-630

## Next action

1. Jamie makes the Stripe price and sets `STRIPE_PRICE_INSCRIPTION_PRO` (`.icm/setup/registration-fee-price.md`), then tests on the preview or on UAT.
2. Jamie ticks Ready to merge on https://github.com/k0d0minio/berceo/pull/178, then says `release JAM-630`.

## How to test

Sign in as a new professional, send the file, and validate it in `/admin/dossiers`. Her home shows « Frais d'inscription » with the client's text and 14,90 €, and « Demandes » sends her back home. Pay with the Stripe test card 4242 4242 4242 4242: « Demandes » opens, and her file and her account page in `/admin` say « Payés le » with the date.

## Criteria

- Met by CI (`ci` green at cfaf282): the gate of the four parts (`rules.test.ts`), the migration and the exemption (`registration-fee-migration.test.ts`), the amount 14,90 € only (`professionnelle.test.ts`).
- Replay safety, expired and failed Checkout: the code moves a row only from `en_attente` (`confirmFeeCheckout`, `markFeeClosed`). No database test proves it: CI has no Stripe.
- Operator: the block, the payment on UAT, the state on the founders' pages, AC-1 of the request.

## Differences from the spec

- The fee's price is in `src/content/professionnelle.ts`, not on a vitrine page. `vitrine.test.ts` does not read that file and is unchanged. `professionnelle.test.ts` holds the fee to 14,90 € only.
- The verification queue lists only files that wait. With Q1 (pay after the validation) no file in the queue owes the fee. The state is on the file page and the account page only.

## Blockers

- The Stripe price and `STRIPE_PRICE_INSCRIPTION_PRO` in Vercel (test for Preview and `uat`, live for Production).
- The updated professional terms: not available. The block shows a placeholder line (`frais.conditions`, `@relecture`).

## Do not touch

- `src/content/paiement.ts`, `tarifs.ts`, `demandes.ts`, `accueil.ts`, `src/app/globals.css`: other runs of this wave.
- Migration 0041 is this run's. A merge that brings another 0041 renumbers this one (`rules/github.md`).
