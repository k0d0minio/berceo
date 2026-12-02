# Handoff jam-640

## Next action

L'opérateur teste la preview, puis coche Ready to merge. Ensuite `release JAM-640`.

## How to test

Ouvrez l'accueil de la preview. Les titres et la navigation sont en Comodo, en capitales. Une lettre accentuée s'affiche sans accent (« SECURITE »). Les chiffres, l'apostrophe et le trait d'union sont en Nunito.

## Blockers

- Licence : Jamie a acheté Comodo (2026-12-02, en chat : « I purchased it »). Les fichiers du dossier sont pourtant la version « Comodo Regular Free » (même empreinte que `~/Downloads/comodo.zip` du 2026-11-27) : seulement A à Z et a à z, sans accents, chiffres, trait d'union ni ponctuation. Quand les fichiers complets de l'achat arrivent, remplacez `src/fonts/comodo-regular-neutre.ttf` dans `src/app/fonts.ts`.

## Do not touch

- `.font-display` dans `src/app/globals.css` : JAM-642 change la césure des titres.
