# Spec: Espaces connectés : remplacer le fond gris perle

- ticket: JAM-647
- requests: none
- touches: src/components/shell/portal-shell.tsx, src/components/ui/card.tsx, src/app/(portail)/design-system/portail/page.tsx
- complexity: trivial

## Problem

JAM-641 asks to limit the light grey backgrounds. The run of JAM-641 removed the pearl grey from the sections of the public site. The signed-in spaces (family, professional, administration) still have a pearl grey page background, with white cards on it. The public site and the signed-in spaces then follow two different rules.

## Proposed change

The signed-in spaces get a white page background (Q1: J, 2026-12-03, « Fond blanc »). The white cards keep their white fill and get a thin pearl border, so that they stay visible on white (Q2: J, 2026-12-03, « Un bord fin gris perle, la carte reste blanche »). The sage and taupe cards do not change. The portal specimen on `/design-system/portail` shows the new look. No new colour: the change uses the tokens of `globals.css` only.

## Acceptance criteria

- [ ] In the family space, the professional space and the administration, the page background is white, not pearl grey. (verify: agent)
- [ ] On these pages, each white card has a thin pearl border and is clearly separate from the white page. (verify: agent)
- [ ] The sage and taupe cards keep their fill and have no border. (verify: agent)
- [ ] `/design-system/portail` shows the portal blocks on white with the bordered cards. (verify: agent)
- [ ] The public site does not change. (verify: operator)
- [ ] The `ci` run is green. (verify: CI)

## Out of scope

- Small pearl elements inside a page: the status badges of the administration, the frame of a PDF document, the pearl veil of the mobile menu. They are not sections or boxes.
- Any change of a colour value in `globals.css`.
- The public site (done in JAM-641).
- The text colours (JAM-641).

## Open questions

- The border uses the pearl token, which is already the border colour of the shadcn contract (`--border`). No change of the DA palette.
