# Handoff jam-640

## Next action

L'opérateur teste la preview, puis coche Ready to merge. Ensuite `release JAM-640`.

## How to test

Ouvrez l'accueil de la preview. Les titres et la navigation sont en Comodo, en capitales. Les accents, les chiffres et l'apostrophe sont en Fredoka, car la version gratuite de Comodo n'a que les lettres A à Z.

## Blockers

- Licence : le fichier est « Comodo Regular Free » de Craft Supply Co., sans fichier de licence (« All rights reserved »). Jamie l'a donné le 2026-12-02 : « I have just added a comodo folder in the public folder. You may proceed now ». La licence web et la version complète restent sur JAM-308.

## Do not touch

- `.font-display` dans `src/app/globals.css` : JAM-642 change la césure des titres.
