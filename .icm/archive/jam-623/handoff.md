# Handoff jam-623

## Next action

The operator tests the preview, ticks Ready to merge on pull request #180, then says `release JAM-623`.

## How to test

Sign in on the preview as a subscribed family with an address, open a request with a waiting answer, click « Accepter et réserver » then « Confirmer la réservation », and see the garde in « Mes réservations » with no Stripe page. Do the same on a regular request: every night is booked at once. Open « Tarifs » and the FAQ: no service fee, no « 3 % ».

## Acceptance criteria

- JAM-623#AC-1 (« Tarifs » has no service fee): met, checked on the preview a33401c (no « frais », no percentage, the intro says two elements).
- Booking with no Stripe page, one night and a regular request: to verify by the operator.
- No « frais de service » or « 3 % » in `src/content/` but the back-office: met by CI (`vitrine.test.ts`, `paiement.test.ts`, `gardes.test.ts`).
- « Tarifs » shows no block « Les frais de service »: met, checked on the preview.
- A cancellation or an absence creates no credit, and its screens and e-mails name no fee: met by CI (`templates.test.ts`, `gardes.test.ts`); the statements are gone from `src/lib/gardes/gardes.ts`.
- « Paiements » of the back-office still shows the past payments: to verify by the operator.
- No migration in `drizzle/`: met, the branch adds none.

## Blockers

- Ready to merge is not ticked.

## Do not touch

- `src/db/schema.ts`, `drizzle/` and `src/app/api/webhooks/stripe/`: JAM-630 owns them. The tables `payments`, `credits` and `credit_spends` stay.
- `src/app/globals.css` and `src/content/accueil.ts`.
