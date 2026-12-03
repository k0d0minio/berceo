# Handoff jam-656

## Next action

L'opérateur teste la preview, coche **Ready to merge** sur la pull request #195, puis dit `release JAM-656`.

## Criteria

- JAM-656#AC-1 : atteint (agent, preview `12d84ea`).
- `/comment-ca-marche` : « Je suis parent » blanc, « Je suis professionnel/le » sauge. Atteint (agent).
- `/comment-ca-marche/professionnelles` : « Je suis professionnel/le » blanc, « Je suis parent » sauge. Atteint (agent).
- Le bouton blanc porte `aria-current="page"`, le bouton sauge mène à l'autre page. Atteint (agent).
- Le job `ci` est vert. Atteint (CI, `12d84ea`).

## How to test

Sur la preview, ouvrir `/comment-ca-marche`. Le bouton « Je suis parent » est blanc, « Je suis professionnel/le » est sauge. Cliquer « Je suis professionnel/le » : sur la nouvelle page, ce bouton est blanc et « Je suis parent » est sauge.

## Blockers

- none

## Do not touch

- Les petites lignes blanches du bandeau : JAM-657, une autre session.
