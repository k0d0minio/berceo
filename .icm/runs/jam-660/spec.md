# Spec: Espaces connectés : vérifier les titres (Comodo, coupures de mots) avec les comptes de test

- ticket: JAM-660
- requests: none
- touches: src/app/(portail)/, src/components/shell/, src/components/admin/, src/components/compte/, src/components/demandes/, src/components/frais-inscription/, src/components/recherche/, src/components/ui/keep-words.tsx
- complexity: standard

## Problem

JAM-642 retire la césure des titres et garde chaque mot entier. Les pages publiques sont vérifiées de 320 px à 1280 px. Dans les espaces connectés, seul l'espace admin est vu. Les espaces famille et professionnelle ne sont pas vus connecté, et la police Comodo (JAM-640) n'est pas vue connecté. Environ 30 titres écrits à la main n'utilisent pas `KeepWords`.

## Proposed change

Chaque titre des espaces famille, professionnelle et admin garde ses mots entiers. Un mot avec un trait d'union reste sur une ligne. Un « ? » ou un « : » reste sur la ligne du mot qui le précède. Les titres H1 et H2 sont en Comodo, en capitales. Aucun titre ne déborde de l'écran, de 320 px à 1280 px.

## Acceptance criteria

- [ ] Connecté en admin, aucun titre ne coupe un mot en fin de ligne, de 320 px à 1280 px. (verify: agent)
- [ ] Connecté en famille et en professionnelle, aucun titre ne coupe un mot en fin de ligne, de 320 px à 1280 px. (verify: operator)
- [ ] Aucun « ? » ni « : » ne reste seul au début d'une ligne de titre, dans les trois espaces. (verify: agent)
- [ ] Les titres H1 et H2 des trois espaces sont en Comodo, en capitales. (verify: agent)
- [ ] Aucun titre ne déborde de l'écran, dans les trois espaces, de 320 px à 1280 px. (verify: agent)
- [ ] Chaque titre en police d'affichage des espaces connectés passe par `KeepWords` ou `keepWordsIn`. (verify: CI)

## Out of scope

- La création des comptes de test famille et professionnelle. C'est l'acte de Jamie (`.icm/setup/checktest-accounts.md`).
- Les pages publiques de la vitrine. JAM-642 les a vérifiées.
- Un changement de la DA, des tailles de titre ou de la police.

## Open questions

- none
