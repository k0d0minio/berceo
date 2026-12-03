# Spec: Modifier « vous vous reposez » en « votre bébé est entre de bonnes mains »

- ticket: JAM-659
- requests: JAM-659
- touches: src/content/accueil.ts
- complexity: trivial

## Problem

Sur la page d'accueil, la troisième étape de « Comment ça marche » (« Dormez enfin ») dit : « Votre professionnelle veille sur votre bébé pendant onze heures. Vous vous reposez. » La cliente veut remplacer « vous vous reposez » par « votre bébé est entre de bonnes mains ».

## Proposed change

Le texte de la troisième étape devient : « Votre professionnelle veille sur votre bébé pendant onze heures. Votre bébé est entre de bonnes mains. » Le titre de l'étape et les deux autres étapes ne changent pas.

## Acceptance criteria

- [ ] JAM-659#AC-1: WHEN a person opens / THE Votre professionnelle veille sur votre bébé pendant onze heures. Vous vous reposez. SHALL Modifier « vous vous reposez » en « votre bébé est entre de bonnes mains » (verify: agent)
- [ ] Sur `/`, la troisième étape montre « Votre professionnelle veille sur votre bébé pendant onze heures. Votre bébé est entre de bonnes mains. » (verify: agent)
- [ ] Les tests du catalogue de contenu (`vitrine.test.ts`) passent (verify: CI)

## Out of scope

- Les autres phrases avec « vous vous reposez » : l'introduction de l'accueil, l'étape de `/comment-ca-marche` et les spécimens de `/design-system`. La cliente a pointé une seule phrase.
- La répétition de « votre bébé » dans les deux phrases. Le texte suit les mots de la cliente.
- Le changement de JAM-658, qui touche aussi l'accueil, dans son propre ticket.

## Open questions

- none
