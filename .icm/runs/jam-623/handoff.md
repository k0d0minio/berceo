# Handoff jam-623

## Next action

The operator answers Q1 to Q4 on the HUD card or in the body of pull request #180, then says `new JAM-623`. The session runs `questions.sh JAM-623`, puts the answers in `spec.md`, and runs `new-run.sh JAM-623 --refresh-body`. Then the operator ticks Spec approved and says `build JAM-623`.

## How to test

After the build, on the preview: sign in as a subscribed family, accept an answer, and see the garde in « Mes réservations » with no Stripe page. Open « Tarifs » and see no service fee.

## Blockers

- Q1 to Q4 wait for the operator's answers.
- Spec approved is not ticked.

## Do not touch

- `src/db/schema.ts`, `drizzle/` and `src/app/api/webhooks/stripe/`: JAM-630 owns them.
- `src/app/globals.css` and `src/content/accueil.ts`.
