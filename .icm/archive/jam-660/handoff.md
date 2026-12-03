# Handoff jam-660

## Next action

L'opérateur teste la preview, puis coche Ready to merge sur la pull request #200. Ensuite `release JAM-660`.

## How to test

Connectez-vous en famille, puis en admin, sur un téléphone de 360 px et sur une tablette. Ouvrez chaque page de l'espace. Aucun titre ne coupe un mot, ne déborde, ni ne commence une ligne par « ? » ou « : », et les grands titres sont en Comodo capitales.

## Acceptance criteria

- Connecté en professionnelle : vérifié par l'agent le 2026-12-03, serveur local sur la base de démonstration. 22 contrôles (10 pages, dont une demande, une garde et une conversation, à 320, 360, 768 et 1280 px). Aucun mot coupé, aucun « ? » ni « : » seul en début de ligne, aucun débordement. Chaque titre en police d'affichage est en Comodo (`titre`), en capitales.
- Connecté en famille et en admin : non vérifié par l'agent. Jamie, 2026-12-03 : « Skip family and admin ». L'opérateur les vérifie (How to test).
- Chaque titre en police d'affichage des espaces connectés passe par `KeepWords` : `src/components/ui/keep-words-coverage.test.ts`, CI verte (job `code`).

## Ce qui change

- 40 titres écrits à la main passent par `KeepWords` : espaces famille, professionnelle et admin, la page `/design-system/portail`, les cartes de demande, le bloc « Mon compte », le bloc des frais d'inscription.
- Un titre avec une icône (admin : dossiers, utilisateurs) garde le texte dans un `<span>`, pour que l'icône et le texte restent deux éléments du flex.
- Les titres de section à la taille H3 restent en Nunito (Q2).

## Blockers

- none

## Do not touch

- none
