# Handoff jam-462

## Next action

The operator answers Q1 and Q2 on the HUD card (or in the pull request), then ticks Spec
approved, then says `build JAM-462`.

## How to test

Run `npm run demo:db` with the Neon key and the demo passwords from BAXTER's keyring, then
`npm run dev`. Sign in on http://localhost:3000 as `test+berceo-famille@jamienisbet.com` with
the code from the test+ mailbox. The family's home shows its subscription, requests and gardes.

## Blockers

- Q1 and Q2 wait for an answer.

## Do not touch

- UAT, the preview database and production. The seed writes only the Neon branch `local`.
