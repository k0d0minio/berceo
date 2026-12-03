# Handoff jam-642

## Next action

L'opérateur teste la preview, puis coche Ready to merge. Release fusionne.

## How to test

Sur la preview, ouvrez « Charte des professionnelles » et la FAQ sur un téléphone. Le mot « PROFESSIONNELLES » reste entier sur une ligne. Aucun titre ne coupe un mot, même « vérifie-t-il » dans la FAQ, et aucun « ? » ne reste seul sur une ligne. Connectez-vous à l'espace admin sur un téléphone : « ABONNEMENTS », « SIGNALEMENTS », « RÉSERVATIONS » et « ADMINISTRATIVES » restent entiers.

## Choix à vérifier

- La césure automatique des titres (police d'affichage) est désactivée.
- Pour que le mot le plus long tienne sur l'écran, les tailles H1 et H2 diminuent sur un écran étroit. H1 : 40 px au plus sur téléphone (environ 23 px à 360 px de large, 26 px à 390 px). H1 : 60 px au plus sur tablette (environ 51 px à 768 px). H2 : 32 px au plus (environ 28 px à 360 px). Sur ordinateur, les tailles ne changent pas.
- Mesuré avec Comodo (JAM-640). « PROFESSIONNELLES » fait environ 11,25 em. La règle divise par 11,5 dans `src/app/globals.css`. Aucun titre ne coupe un mot ni ne déborde de 320 px à 1280 px.
- Les titres de la vitrine gardent sur une ligne un mot avec son propre trait d'union (« vérifie-t-il », « sages-femmes ») et un signe après l'espace (« Berceo ? », « engagement : »). Le texte ne change pas (`src/components/ui/keep-words.tsx`). Les espaces connectés ont la même règle : le titre de la page, les titres des fenêtres de confirmation, des cartes et des encarts vides.
- `overflow-wrap: break-word` reste comme dernière protection, pour un mot plus large que l'écran.

## Blockers

- none

## Do not touch

- none
