# Handoff jam-462

## Next action

The operator runs `npm run demo:db` once, as `.icm/setup/local-demo-database.md` says, and
signs in on http://localhost:3000. Then the operator ticks Ready to merge and says
`release JAM-462`.

## How to test

With `NEON_API_KEY` and `BERCEO_DEMO_PASSWORD` from BAXTER's keyring, run `npm run demo:db`, then
`npm run dev`. Sign in on http://localhost:3000/connexion as `test+berceo-parent@jamienisbet.com`:
Laura's home shows her Sérénité plan, her requests with two answers, and her gardes. Then sign
in as `test+berceo-admin@jamienisbet.com` with the code from the test+ mailbox: « Vue d'ensemble »
lists the families, professionals and gardes of the demo.

## Criteria

- Met by CI (run `ci` green at 6eb4fdd): the seed refuses Vercel, production, the UAT, preview
  and production addresses, and each database without the marker of the branch `local`
  (`src/lib/demo/guard.test.ts`). The data set has only `test+berceo-*` addresses and made-up
  Stripe ids (`src/lib/demo/data.test.ts`). The demo code imports no Stripe, Resend or e-mail
  code, and fetches only the Neon API and the branch's Neon Auth
  (`src/lib/demo/isolation.test.ts`).
- Not verified (verify: agent): a checktest sign-in on the local server as each role. It needs
  the branch `local`, and `npm run demo:db` needs the operator's Neon key and the test password.
  No session made the branch.
- For the operator: `npm run demo:db` makes and resets the branch, the seed fills it, runs again
  without duplicates, prints the accounts, and the docs say how.

## Blockers

- none

## Do not touch

- UAT, the preview database and production. The seed writes only the Neon branch `local`.
