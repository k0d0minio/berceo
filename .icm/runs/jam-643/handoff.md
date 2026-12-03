# Handoff jam-643

## Next action

Test on the preview, tick Ready to merge, then say `release JAM-643`.

## How to test

Open the home page of the preview and scroll to the footer. Today it shows no social icon, because the addresses are empty (Q2). This is the correct state until Berceo gives the addresses.

## Acceptance criteria

- JAM-643#AC-1: met in code, not yet visible. The preview footer has no icon, because no address is set (Q2). The icons show when a later ticket fills `SOCIAL_ACCOUNTS`. Checked on the preview by the agent, 2026-12-03.
- Icon and link for a set address: met, CI green (`src/lib/reseaux/config.test.ts`).
- No icon for an empty address, no row when all are empty: met, CI green, and seen on the preview.
- New tab with `rel="noopener noreferrer"`: met, CI green.
- White icons on the sage band: operator. Visible only after an address is set.
- No invented address: met. Both addresses are empty.

## Notes

- The icons come from `src/components/icons.tsx` (Phosphor, fill weight), not `berceo-icons.tsx`. That file holds Surya's 18 drawings only.
- The request status of JAM-643 is not set to `built`: `features/linear-writes.md` forbids a change of the description (see `findings.md`).

## Blockers

- none

## Do not touch

- none
