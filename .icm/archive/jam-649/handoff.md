# Handoff jam-649

## Next action

The operator tests on the preview and ticks Ready to merge. Then the operator says `release JAM-649`.

## How to test

On the preview, sign in as an admin and open « Utilisateurs ». Open a professional: under Identité, see the sections Profil and Justificatifs with her photo, her documents and the link « Ouvrir son dossier ». Open a family: see her address and her context line.

## Acceptance criteria

- Met by green CI: the 404 for a non-admin (the guard is unchanged), the address guard test (the new reader is in `src/lib/famille/`).
- Deleted account: met by the code. The page reads the address and the file only when `deletedAt` is null. No test covers it.
- The `agent` criteria (profile, photo, documents, link, family address): not checked on the preview. The session has no admin sign-in on the preview. The operator checks them.

## Blockers

- none

## Do not touch

- The decisions on the verification file (`src/app/(portail)/admin/dossiers/[id]/`).
