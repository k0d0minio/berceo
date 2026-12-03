# Handoff jam-660

## Next action

L'opérateur coche Spec approved sur la pull request #200, puis dit `build JAM-660`.

## How to test

Connectez-vous sur le serveur local (base de démonstration) ou sur la preview en famille, en professionnelle et en admin, sur un téléphone de 360 px et sur une tablette. Ouvrez chaque page. Aucun titre ne coupe un mot, ne déborde, ni ne commence une ligne par « ? » ou « : », et les grands titres sont en Comodo capitales.

## Blockers

- La base de démonstration locale existe : la branche Neon `local` de `uat-berceo`. Ses outils sont sur la PR #190 (JAM-462), pas encore sur `main`.
- Le Build demande à Jamie le mot de passe des comptes `test+berceo-parent` et `test+berceo-professionnel` (aujourd'hui un mot de passe provisoire). Le compte admin a le mot de passe de la checktest. Les codes de connexion arrivent dans la boîte test+ (`baxter_tool run google_workspace search_messages`).
- Dans un worktree, démarrer avec `npx next dev --webpack` sur un autre port que 3000 (le port de la session JAM-462).

## Do not touch

- none
