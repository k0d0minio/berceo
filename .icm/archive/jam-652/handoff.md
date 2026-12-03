# Handoff jam-652

## Next action

Jamie teste sur la preview, coche Ready to merge, puis dit `release JAM-652`.

## Acceptance criteria

- CI (vert à e0686de) : la limite de 300 caractères, le texte vide, la règle « même adresse » (`access-notes.test.ts`), la colonne lue seulement par `bookingAddress` (`address-guard.test.ts`). La suppression du compte efface la ligne du profil, donc les précisions.
- Agent : non vérifié sur la preview. Aucun compte de test n'a été utilisé dans cette session. L'opérateur vérifie AC-1 et les critères `agent`.

## How to test

Sur la preview, connectez-vous comme famille et ouvrez « Mon profil ». Sous l'adresse, écrivez « Place de garage devant la maison », enregistrez et rechargez. Puis, comme professionnelle réservée sur une garde à cette adresse, ouvrez la garde : la précision est sous l'adresse.

## Blockers

- none

## Do not touch

- none
