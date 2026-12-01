# Setup — the price of the professional's registration fee

Language: en

This file belongs to the repo. It is one act that a person does in Stripe and in Vercel. A
session reads the boxes and does not tick them.

A validated professional pays a one-off registration fee of 14,90 € before she reaches the
requests (JAM-630). The Checkout reads the Stripe price id from the environment variable
`STRIPE_PRICE_INSCRIPTION_PRO`. The value is never in git. Where the variable is empty, the
button « Payer les frais d'inscription » gives the generic payment error, and nothing is paid.

## The act

- [ ] In Stripe, test mode: make a product « Frais d'inscription professionnelle » with a
      one-off price of 14,90 EUR (not a recurring price).
- [ ] In Vercel, project `berceo`, Settings, Environment Variables: add
      `STRIPE_PRICE_INSCRIPTION_PRO` with the test price id for `uat` and for Preview.
- [ ] Redeploy UAT. Sign in on UAT as a validated professional with no fee, pay with a Stripe
      test card, and make sure that « Demandes » opens after the payment.
- [ ] In Stripe, live mode: make the same product and price.
- [ ] Add `STRIPE_PRICE_INSCRIPTION_PRO` with the live price id for Production, before the
      promotion of the release that has JAM-630.

## Notes

- The webhook endpoint needs no new event. The fee uses the Checkout events that the endpoint
  already receives.
