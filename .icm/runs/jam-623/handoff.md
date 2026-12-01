# Handoff jam-623

## Next action

Q1 to Q4 have answers (Jamie, 2026-12-01). The operator ticks Spec approved on pull request #180, then says `build JAM-623`.

## How to test

After the build, on the preview: sign in as a subscribed family, accept an answer, and see the garde in « Mes réservations » with no Stripe page. Open « Tarifs » and see no service fee.

## Blockers

- Spec approved is not ticked.

## Do not touch

- `src/db/schema.ts`, `drizzle/` and `src/app/api/webhooks/stripe/`: JAM-630 owns them.
- `src/app/globals.css` and `src/content/accueil.ts`.
