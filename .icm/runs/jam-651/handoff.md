# Handoff jam-651

## Next action

The operator answers Q1 to Q6 on the HUD card or in the pull request. Then the operator says `new JAM-651`. The session runs `questions.sh JAM-651`, puts the answers in `spec.md`, and runs `new-run.sh JAM-651 --refresh-body`. Then the operator ticks Spec approved and says `build JAM-651`.

## How to test

On the preview, sign in as a family and open « Mon profil ». At the bottom, the block « Mon compte » shows three actions. Try each one with a test family that has no garde to come.

## Blockers

- Q1 to Q6 wait for answers.

## Do not touch

- `src/components/shell/`: JAM-650 changes the family menu and the header.
- `src/app/globals.css`: JAM-641.
