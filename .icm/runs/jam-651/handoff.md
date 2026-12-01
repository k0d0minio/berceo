# Handoff jam-651

## Next action

The operator tests on the preview and ticks Ready to merge. Then the operator says `release JAM-651`.

## How to test

On the preview, sign in as a test family with no garde to come and open « Mon profil ». At the bottom, « Mon compte » has three buttons: sign out, suspend, delete. Suspend, sign in again, and reactivate on the page that opens. Do the same as a professional on her profile page.

## Criteria

- CI (green at 39c94b3): the garde refusal, the pause with the holder as author, the subscription stop, the own-pause reactivation, the last-name check, the sign-in routing, the words test.
- Agent: the sign-out of the block was not checked on the preview. It is the header's sign-out action.
- Operator: the block on both profile pages, and the full pause, reactivate and delete flow.

## Blockers

- none

## Do not touch

- `src/components/shell/`: JAM-650.
- `src/app/globals.css`: JAM-641.
