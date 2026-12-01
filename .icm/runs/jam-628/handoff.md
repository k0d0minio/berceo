# Handoff jam-628

## Next action

The operator tests the page on the preview or on UAT. Then the operator ticks Ready to merge in pull request #177 and says `release JAM-628`.

## How to test

Open « Nos partenaires » from the footer. Fill in the form with a test brand and send it. The mail arrives at the address of `CONTACT_EMAIL`, with « Proposition de partenariat » and the brand in the subject. A reply goes to the address that you typed.

## Criteria

- Met (CI green, run of b857a88): the field rules, the trap field, the shared send limit, the footer and the sitemap links, the 404 where `CONTACT_EMAIL` is empty.
- Met (agent, on the preview): `/nos-partenaires` shows the banner, the section « Ils accompagnent Berceo » and the form with the four fields. The footer has the link.
- For the operator: AC-1 of the request, and the test mail.

## Blockers

- none

## Do not touch

- `src/app/globals.css`, `src/content/accueil.ts`, `src/content/tarifs.ts`, `src/content/paiement.ts` and the Stripe code: other runs of 2026-12-01 change them.
