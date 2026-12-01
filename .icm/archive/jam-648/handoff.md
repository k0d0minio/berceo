# Handoff jam-648

## Cause

Le contrôle de validation fonctionne, mais il est difficile à trouver et son bouton de confirmation est presque illisible : le texte de « Oui, confirmer » est taupe (#BAB9AD) sur le vert de confirmation (#B6D3C6), un contraste d'environ 1,2:1, et il semble désactivé à côté du bouton rouge « Non, revenir au dossier ».

## Ce qui a été vérifié (2026-12-01)

- Sur UAT, avec le compte admin de test `test+admin@jamienisbet.com` (rôle donné par Jamie le 2026-12-01, par une requête SQL sur la branche `main` du projet Neon `uat-berceo`).
- La file `/admin/dossiers` montre le dossier de Romane Le Morvan. Seul le nom est un lien. Aucun bouton sur la ligne.
- La page du dossier fait environ 4100 px. Le bloc « Décision » est tout en bas (vers 3800 px).
- « Valider le profil » n'est pas désactivé. Le clic ouvre la fenêtre de confirmation. Le texte de « Oui, confirmer » se voit à peine (couleur calculée rgb(186, 185, 173) sur rgb(182, 211, 198)).
- Le dossier n'a pas été validé : la fenêtre a été fermée sans confirmer.
- Le code de la décision (`decideFile`, `decide`, `DecisionPanel`) ne contient pas de faute. La capture du client : 0 erreur console, 0 requête en échec.
- Les mêmes classes existent depuis JAM-300 : chaque fenêtre de confirmation avec un bouton vert a le même défaut, pas seulement celle-ci.

## Décisions (Jamie, 2026-12-01, dans le chat : « Use the defaults »)

- Q1 : texte blanc sur le bouton vert de confirmation, comme le bouton rouge. Cela vaut pour chaque fenêtre de confirmation du site.
- Q2 : un bouton « Voir le dossier » sur chaque ligne de la file, et les boutons de décision aussi en haut du dossier.

## Next action

L'opérateur teste la preview, coche **Ready to merge**, puis `release JAM-648`.

## How to test

Sur la preview, connectez-vous en admin et ouvrez Dossiers : chaque ligne a un bouton « Voir le dossier ». Le dossier montre les boutons de décision en haut et en bas. Cliquez sur « Valider le profil » : « Oui, confirmer » s'écrit en blanc et se lit.

## Blockers

- none

## Do not touch

- Ne validez pas le dossier de Romane Le Morvan sur UAT : c'est un vrai dossier.
