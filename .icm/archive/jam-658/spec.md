# Spec: Modifier le « dormez enfin » en reposez vous

- ticket: JAM-658
- requests: JAM-658
- touches: src/content/accueil.ts
- complexity: trivial

## Problem

La troisième étape de « Comment ça marche » s'appelle « Dormez enfin ». La cliente veut
« Reposez-vous » à la place. Le titre est sur la page d'accueil et sur la page
`/comment-ca-marche`.

## Proposed change

Le titre de la troisième étape devient « Reposez-vous » sur la page d'accueil. Le texte
sous le titre perd « Vous vous reposez. », qui répète le titre. Il devient « Votre
professionnelle veille sur votre bébé pendant onze heures. ».

## Acceptance criteria

- [ ] JAM-658#AC-1: WHEN a person opens / THE Dormez enfin SHALL Modifier le « dormez enfin » en reposez vous (verify: agent)
- [ ] La page d'accueil montre « Reposez-vous » comme titre de la troisième étape, et pas « Dormez enfin ». (verify: agent)
- [ ] Sur la page d'accueil, le texte de la troisième étape est « Votre professionnelle veille sur votre bébé pendant onze heures. », sans « Vous vous reposez ». (verify: agent)
- [ ] La page `/comment-ca-marche` ne change pas. (verify: agent)
- [ ] Le job `ci` passe, avec `vitrine.test.ts`. (verify: CI)

## Out of scope

- Le titre du bloc « Dormez. Votre bébé est entre de bonnes mains. » ne change pas.
- La page `/comment-ca-marche` garde « Dormez enfin » (Jamie, 2026-12-03).
- Les autres textes de l'accueil (JAM-659 les traite dans sa propre run).

## Open questions

- Réponses de Jamie, 2026-12-03, dans la session :
  - Graphie : « Reposez-vous » (majuscule et trait d'union).
  - Portée : la page d'accueil seulement.
  - Texte de l'étape : le reformuler, sans « Vous vous reposez ». Le nouveau texte porte `@relecture` pour Surya.
