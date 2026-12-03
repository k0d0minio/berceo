# Handoff jam-647

## Next action

The operator tests the preview, ticks Ready to merge, then says `release JAM-647`.

## How to test

Sign in as a family, a professional and a founder on the preview. Open each home and one form page. The page is white and each white block has a thin pearl border.

## Acceptance criteria

- Page background white in the three spaces: met. The three spaces share the portal shell. The shell is white on the preview (`/design-system/portail`, computed `rgb(255, 255, 255)`). The signed-in pages are for the operator's test.
- White cards with a thin pearl border: met on `/design-system/portail` (5 blocks, `1px` pearl). The rule covers each white block in the shell, cards, forms and tables included.
- Sage and taupe cards keep their fill and have no border: met by the rule. It selects white blocks only.
- `/design-system/portail` shows the blocks on white with the borders: met.
- The public site does not change: for the operator. The rule acts only inside the portal shell.
- CI green: met (`ci-status.sh 199`, GREEN at 1242f10).

## Decisions

- Q1, J, 2026-12-03: « Fond blanc ».
- Q2, J, 2026-12-03: « Un bord fin gris perle, la carte reste blanche ».

## Blockers

- none

## Do not touch

- The colour values of `src/app/globals.css`.
