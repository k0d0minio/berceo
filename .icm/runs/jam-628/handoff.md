# Handoff jam-628

## Next action

The operator ticks Spec approved in pull request #177. Then the operator says `build JAM-628`.

## How to test

On UAT, open « Nos partenaires » from the footer. Fill in the form with a test brand and send it. The mail arrives at the address of `CONTACT_EMAIL`, with the brand in the subject.

## Blockers

- The Spec approved tick.

## Do not touch

- `src/app/globals.css`, `src/content/accueil.ts`, `src/content/tarifs.ts`, `src/content/paiement.ts` and the Stripe code: other runs of 2026-12-01 change them.
