# Spec: Mettre les trois petites lignes en blanc pas entourée, simple et sobre

- ticket: JAM-657
- requests: JAM-657
- touches: src/components/shell/mobile-menu.tsx, src/components/icons.tsx
- complexity: trivial

## Problem

Below the `lg` width, the public header and the portal header show a menu button. Today it is a sage capsule with a white border around the three lines. The client wants the three lines in white, with no outline: simple and sober.

## Proposed change

On the sage band and on the home's photograph, the menu button shows only the three white lines. It has no border and no background fill. It looks like the account icon beside it: the same size, the same small growth on hover. The count of unread messages stays on the button. The keyboard focus ring stays visible. The panel that the button opens does not change.

## Acceptance criteria

- [ ] JAM-657#AC-1: WHEN a person opens / THE Ouvrir le menu SHALL Mettre les trois petites lignes en blanc pas entourée, simple et sobre (verify: agent)
- [ ] On `/` at 375 px, the menu button shows three white lines with no border and no background. (verify: agent)
- [ ] On a page with the sage band (for example `/tarifs`) at 375 px, the menu button shows three white lines with no border and no background. (verify: agent)
- [ ] The menu icon has the same size as the account icon beside it. (verify: agent)
- [ ] A click on the menu button opens the menu panel. Escape closes it. (verify: agent)
- [ ] A Tab key press puts a visible focus ring on the menu button. (verify: agent)
- [ ] In a signed-in space at 375 px, the menu button has the same look, and the unread count still shows on it. (verify: agent)
- [ ] The `ci` run is green. (verify: CI)

## Out of scope

- The close button inside the white menu panel.
- The links and the actions of the menu panel.
- The account icon and the other parts of the header (JAM-656 runs in another session).
- The shared `Button` component and its variants.

## Open questions

- Hover: the button grows a little, like the account icon. The lines stay white. J chose "Grows slightly" in the question dialog (2026-12-03).
- Icon size: the same as the account icon (28 px). J chose "Same as account icon" in the question dialog (2026-12-03).
