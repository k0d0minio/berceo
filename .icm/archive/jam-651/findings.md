# Findings jam-651

## F1. A subscription Checkout still open can complete after the family pauses or deletes her account

- kind: finding
- Problem: `endAtPeriodEnd` stops a subscription that Stripe already has. A row `en_attente` (a Checkout opened, not paid) has no Stripe subscription yet. If the family pays that Checkout after her pause or her deletion, Stripe makes a subscription that renews.
- Proposed changes: expire the open Checkout of the family in the pause and the deletion, or refuse a completed Checkout of a suspended account in the webhook.
- Acceptance criteria: a Checkout completed after the pause or the deletion leaves no subscription that renews.
- Outcome: filed in Triage.
- filed: JAM-655
