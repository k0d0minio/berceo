# Spec: Dans nos gardes de nuit, mettre en blanc « qui je suis » si je clique sur professionnelle

- ticket: JAM-656
- requests: JAM-656
- touches: src/components/vitrine/persona-switch.tsx
- complexity: trivial

## Problem

Sur « Comment ça marche », le sélecteur « Je suis parent » / « Je suis professionnel/le » remplit en sauge le côté ouvert et laisse l'autre en blanc. La cliente trouve cela peu lisible : le bouton choisi se fond dans le bandeau sauge. Elle demande le contraire : le côté choisi en blanc.

## Proposed change

Le bouton du côté ouvert est blanc (variante `blanc` : fond blanc, bord sauge, texte taupe). L'autre bouton est sauge (variante `sauge` : fond sauge, bord blanc, texte blanc). Cela vaut pour les deux pages : `/comment-ca-marche` (parent) et `/comment-ca-marche/professionnelles`. Le bouton ouvert garde `aria-current="page"` et ne réagit pas au clic.

## Acceptance criteria

- [ ] JAM-656#AC-1: WHEN a person opens /comment-ca-marche THE Je suis professionnel/le SHALL Dans nos gardes de nuit, mettre en blanc « qui je suis » si je clique sur professionnelle le mettre en blanc et si je cl (verify: agent)
- [ ] Sur `/comment-ca-marche`, le bouton « Je suis parent » est blanc et le bouton « Je suis professionnel/le » est sauge. (verify: agent)
- [ ] Sur `/comment-ca-marche/professionnelles`, le bouton « Je suis professionnel/le » est blanc et le bouton « Je suis parent » est sauge. (verify: agent)
- [ ] Le bouton blanc porte `aria-current="page"`. Le bouton sauge mène à l'autre page. (verify: agent)
- [ ] Le job `ci` est vert. (verify: CI)

## Out of scope

- Les trois petites lignes en blanc du bandeau (JAM-657, une autre session).
- Les variantes `blanc` et `sauge` du bouton elles-mêmes : aucune couleur nouvelle.
- Tout autre sélecteur ou bouton du site.

## Open questions

- none. Le bouton de l'autre côté est sauge : Jamie a choisi « Sage (Recommended) », 2026-12-03.
