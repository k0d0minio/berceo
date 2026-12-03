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
- Verified by the agent on 2026-12-03: Jamie ran `npm run demo:db`. It made the branch
  `local`, migrated it, signed up the parent and professional accounts on the branch's Neon
  Auth, and filled it (users 17, care requests 20, bookings 13, messages 50). On the local dev
  server the parent signed in on `/connexion` and saw « Bonjour Laura », her Sérénité plan, her
  requests with their answers, the regular nights and her past gardes. The photos of « Mes
  professionnelles » answer 200 as SVG from their demo keys.
- Verified by the agent on 2026-12-03: the professional signed in with her password and the
  six-digit code from the test+ mailbox, and saw « Bonjour Amélie », her note 4,9 over 2 gardes
  and her open menu (her registration fee is settled). The code e-mail needs `RESEND_API_KEY` in
  `.env.local`: the key of the Resend account where `mail.jamienisbet.com` is verified (the
  `kodominio` key of the keyring; the `remi21` key is refused).
- Not verified: the founder's sign-in. Its account is the UAT checktest account, and its
  password is in the checktest keyring, which the session did not read.
- The run of 2026-12-03 gave the two new accounts a placeholder password, not the checktest
  password. Run `npm run demo:db` again with the real password: it makes the branch again.
- For the operator: `npm run demo:db` makes and resets the branch, the seed fills it, runs again
  without duplicates, prints the accounts, and the docs say how.

## Blockers

- none

## Do not touch

- UAT, the preview database and production. The seed writes only the Neon branch `local`.
