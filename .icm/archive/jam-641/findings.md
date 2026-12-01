# Findings jam-641

## F1. The signed-in spaces still use a pearl page background

- The portal shell (`src/components/shell/portal-shell.tsx`) paints every signed-in page pearl. Its white cards need that background to show.
- JAM-641 asks for fewer pearl backgrounds "autant que possible". This run changes the vitrine only. A white portal background needs a new edge or tone for each white card: a design choice, not a colour swap.
- Small pearl surfaces stay: chips, status badges, calendar days, file rows, fields, table hover. They are controls, not sections.
- filed: JAM-647
