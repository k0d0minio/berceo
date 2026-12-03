# Spec: Modifier le « dormez enfin » en reposez vous

- ticket: JAM-658
- requests: JAM-658
- touches: src/content/accueil.ts, src/content/comment-ca-marche.ts
- complexity: trivial

## Problem

La troisième étape de « Comment ça marche » s'appelle « Dormez enfin ». La cliente veut
« Reposez-vous » à la place. Le titre est sur la page d'accueil et sur la page
`/comment-ca-marche`.

## Proposed change

Le titre de la troisième étape devient « Reposez-vous » sur la page d'accueil. Le même
titre change aussi sur la page `/comment-ca-marche`, pour que les deux pages disent la
même chose. Le texte sous le titre ne change pas.

## Acceptance criteria

- [ ] JAM-658#AC-1: WHEN a person opens / THE Dormez enfin SHALL Modifier le « dormez enfin » en reposez vous (verify: agent)
- [ ] La page d'accueil montre « Reposez-vous » comme titre de la troisième étape, et pas « Dormez enfin ». (verify: agent)
- [ ] La page `/comment-ca-marche` montre « Reposez-vous » comme titre de la troisième étape famille, et pas « Dormez enfin ». (verify: agent)
- [ ] Le job `ci` passe, avec `vitrine.test.ts`. (verify: CI)

## Out of scope

- Le titre du bloc « Dormez. Votre bébé est entre de bonnes mains. » ne change pas.
- Le texte sous le titre de l'étape ne change pas.
- Les autres textes de l'accueil (JAM-659 les traite dans sa propre run).

## Open questions

- Graphie choisie : « Reposez-vous », avec majuscule et trait d'union, comme les autres titres d'étape. Le ticket écrit « reposez vous ».
- La page `/comment-ca-marche` change aussi. Le ticket ne nomme que la page d'accueil.
