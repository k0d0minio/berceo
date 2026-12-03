# Handoff jam-657

## Next action

The operator tests the preview and ticks Ready to merge. Then the operator says `release JAM-657`.

## How to test

On a phone, open the home page, then the prices page. The menu button at the top right is three white lines, with no circle around them. Tap it: the menu opens.

## Acceptance criteria

- JAM-657#AC-1: met. The menu button is three white lines with no outline (preview, 375 px).
- Home at 375 px, three white lines, no border, no background: met (preview).
- `/tarifs` at 375 px, three white lines, no border, no background: met (preview).
- Same size as the account icon: met (both 28 px).
- A click opens the panel, Escape closes it: met (preview).
- Tab gives a visible focus ring: met (preview). The ring is the white circle of the global `:focus-visible` rule.
- Signed-in space at 375 px, same look and the unread count: not checked on the preview, because the check needs a sign-in. The portal shell uses the same component with the same `sauge` variant.
- `ci` green: met.

## Difference from the spec

- The filled `List` glyph of Phosphor draws the three lines cut out of a white rounded square. That is still an outline. The button now uses the bold weight of `List`: three thick lines with round ends. This adds `MenuLinesIcon` to `src/components/icons.tsx`, the one exception to the fill weight. `touches:` names the file.

## Blockers

- none

## Do not touch

- The other parts of the header: JAM-656 changes them in another session.
