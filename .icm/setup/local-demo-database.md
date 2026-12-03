# Setup: the local demo database

- where: the operator's computer, with Neon and the keyring of BAXTER

The local demo database is the Neon branch `local` of the project `uat-berceo` (JAM-462).
`README.md`, section The local demo database, has what the commands do.

The commands need two values. Each comes from BAXTER's keyring for one command. No file of
this repo holds them, and the commands do not print them.
- `NEON_API_KEY`: a Neon API key of the account that owns `uat-berceo`.
- `BERCEO_DEMO_PASSWORD`: the password of the checktest accounts, in BAXTER's data
  (`.icm/setup/checktest-accounts.md`). Use the same password: a checktest run then signs in on
  the local server as on UAT.

## Steps

1. Store the two values in BAXTER's keyring, if they are not there.
2. In the repo folder, write `.env.local` of the development environment
   (`baxter_env.py write-local berceo --path <folder>`). Add `RESEND_API_KEY`: the key of the
   Resend account where `mail.jamienisbet.com` is verified (`resend_api_key`, account
   `kodominio`, of BAXTER's keyring). Without it no code e-mail leaves. Then run:
   `NEON_API_KEY="…" BERCEO_DEMO_PASSWORD="…" npm run demo:db`.
   It prints the sign-in accounts and the invented people.
3. If it stops on "the branch has no Neon Auth address": in the Neon console, open the branch
   `local` of `uat-berceo`, then Auth, and turn it on with the settings of UAT. Run step 2 again.
4. If a sign-in on http://localhost:3000 is refused by Neon Auth: in the Neon console, Auth of
   the branch `local`, allow `localhost`.
5. `npm run dev`, then sign in as `test+berceo-parent@jamienisbet.com`.

- [ ] The branch `local` exists, and `npm run demo:db` printed the accounts.
- [ ] A checktest run signed in on the local server as each of the three roles.
