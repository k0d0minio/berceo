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

## Next action

Attendre les réponses à Q1 et Q2 (corps de la pull request #183). Puis `questions.sh JAM-648` et faire la correction choisie :
- Q1 : la couleur du texte du ton `confirmation` dans `src/components/ui/confirm-dialog.tsx` (et le jeton dans `src/app/globals.css` si un nouveau jeton est nécessaire ; JAM-641 travaille aussi dans ce fichier).
- Q2 : un lien bouton « Voir le dossier » dans `src/components/admin/queue-table.tsx`, et/ou le `DecisionPanel` aussi en haut de `src/app/(portail)/admin/dossiers/[id]/page.tsx`. Les mots dans `src/content/admin.ts`.

## How to test

Sur la preview, connectez-vous en admin et ouvrez Dossiers. Ouvrez un dossier en attente et cliquez sur « Valider le profil ». Le bouton « Oui, confirmer » doit se lire clairement.

## Blockers

- Q1 et Q2 attendent la réponse de Jamie.

## Do not touch

- Ne validez pas le dossier de Romane Le Morvan sur UAT : c'est un vrai dossier.
