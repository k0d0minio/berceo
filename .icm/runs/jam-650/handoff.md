# Handoff jam-650

## Cause

From the `xl` width (1280 px) the portal header shows the navigation in one row that cannot wrap, inside a row of at most 1152 px. The family's seven entries need 1449 px, so « Mon profil » and « Se déconnecter » go past the right edge of the screen.

## Correction

`src/components/shell/portal-shell.tsx`: the navigation takes the free width of the header row (`min-w-0 flex-1`). The list wraps onto a second line, aligned right (`flex-wrap justify-end`). Below `xl` the menu button is unchanged.

## Check before the change

- The client's capture: viewport 1710 x 989, `/espace/famille/abonnement`.
- The capture's DOM with the UAT stylesheet, at 1710 px: list width 1449 px in a row of 1152 px. « Mon profil » ends at x = 1807.
- With the correction, at 1710 px and at 1280 px: two lines, all seven entries and « Se déconnecter » inside the screen. No horizontal scroll.
- At 375 px: the menu button shows. No horizontal scroll.

## Next action

The operator tests the preview and ticks Ready to merge.

## How to test

Sign in as a family on the preview, on a desktop screen. Open « Votre abonnement ». The header shows all seven entries on two lines, up to « Mon profil », and the button « Se déconnecter ».

## Blockers

- none

## Do not touch

- none
