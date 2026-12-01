# Handoff jam-630

## Next action

1. Jamie ticks Spec approved on https://github.com/k0d0minio/berceo/pull/178.
2. Jamie says `build JAM-630`. The answers of Q1 to Q4 are in `spec.md` (chat, 2026-12-01).

## How to test

Build writes this section.

## Blockers

- The tick of Spec approved.
- Jamie creates the Stripe price of 14,90 € (test and live) and sets `STRIPE_PRICE_INSCRIPTION_PRO` in Vercel before the UAT test.
- The updated professional terms text: not available. Build leaves a placeholder.

## Do not touch

- `src/content/paiement.ts`, `src/content/tarifs.ts`, `src/content/demandes.ts`, `src/content/accueil.ts`, `src/app/globals.css`: other runs of this wave own them (JAM-623, JAM-641, JAM-625).
- This run is the only run of the wave with a migration. JAM-629 and JAM-631 wait for this run because they touch the Stripe webhook and the schema.
