# Handoff jam-462

## Next action

After the GitHub Actions hold: record Q1 and Q2 with `questions.sh JAM-462 --answer`, push, run `new-run.sh JAM-462 --refresh-body`. Then the operator ticks Spec
approved, then says `build JAM-462`.

## How to test

Run `npm run demo:db` with the Neon key and the demo passwords from BAXTER's keyring, then
`npm run dev`. Sign in on http://localhost:3000 as `test+berceo-famille@jamienisbet.com` with
the code from the test+ mailbox. The family's home shows its subscription, requests and gardes.

## Blockers

- The GitHub Actions outage hold (2026-12-03): no push until J resumes.

## Do not touch

- UAT, the preview database and production. The seed writes only the Neon branch `local`.
