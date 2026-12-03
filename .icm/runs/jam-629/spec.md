# Spec: Codes promo sur les abonnements famille uniquement

- ticket: JAM-629
- requests: JAM-629
- touches: src/lib/abonnements/promo-codes.ts, src/lib/abonnements/rules.ts, src/lib/abonnements/rules.test.ts, src/lib/abonnements/subscriptions.ts, src/lib/frais-inscription/, src/app/(auth)/inscription-famille/, src/app/(portail)/admin/codes-promo/, src/content/abonnements.ts, src/content/admin.ts
- complexity: standard

## Problem

Les fondatrices veulent distribuer des codes promo au lancement, par exemple 15 % sur les abonnements famille pendant une période limitée. Les codes ne doivent jamais réduire les frais d'inscription des professionnelles. JAM-304 a déjà livré l'essentiel : la page « Codes promo » des fondatrices (pourcentage ou montant, date de fin, nombre d'utilisations), le champ de code sur le Checkout Stripe des formules famille, et le code dans la liste des abonnements. Trois écarts restent. Le coupon Stripe n'est pas limité aux produits famille : seule l'absence du champ sur le Checkout des frais protège les professionnelles. La page d'inscription famille, où la cliente a fait la demande, ne dit pas qu'un code existe. Aucun test ne garde le Checkout des frais sans code.

## Proposed change

Réponses de Jamie dans le chat, 2026-12-03 : Q1 seulement les quatre abonnements, Q2 une ligne sous les formules.

- Chaque coupon créé sur « Codes promo » est limité, chez Stripe, aux produits des quatre abonnements famille (réponse Q1). Un code ne peut donc réduire ni la formule une nuit ni les frais d'inscription des professionnelles, même si un Checkout futur accepte un code.
- Le Checkout de la formule une nuit (14,75 €) n'accepte plus de code promo (réponse Q1).
- Le Checkout des frais d'inscription des professionnelles n'accepte aucun code promo. Un test garde les deux Checkouts sans code.
- La page « Codes promo » dit que les codes valent pour les quatre abonnements famille seulement, jamais pour la formule une nuit ni pour les frais d'inscription des professionnelles. `@relecture` sur ce texte.
- La page `/inscription-famille` montre une ligne sous les formules : le code promo se saisit sur la page de paiement de Stripe (réponse Q2). Elle reprend la phrase de la page « Abonnement ». `@relecture`.
- Le code de 15 % pendant une période limitée existe déjà : la fondatrice choisit « pourcentage », 15, et une date de fin. Chaque formule est un seul paiement pour sa durée, donc 15 % sur ce paiement réduit toute la formule. Le renouvellement est au prix plein.

## Acceptance criteria

- [ ] JAM-629#AC-1: WHEN a person opens /inscription-famille THE Inscription famille : garde de nuit pour votre bébé SHALL Pourrais-tu rajouter un système de code promo sur les abonnements famille uniquement ? L'idée est que lorsque nous feron (verify: operator)
- [ ] Sur UAT, une fondatrice crée sur « Codes promo » un code de 15 % avec une date de fin. Dans Stripe (mode test), son coupon s'applique seulement aux produits des quatre abonnements famille. (verify: operator)
- [ ] Sur UAT, une famille choisit un abonnement, saisit ce code sur le Checkout Stripe, et voit la remise de 15 %. Le code et la remise sont dans la liste des abonnements des fondatrices. (verify: operator)
- [ ] Le Checkout de la formule une nuit et le Checkout des frais d'inscription d'une professionnelle ne montrent aucun champ de code promo. Un test du dépôt le garde. (verify: CI)
- [ ] La page `/inscription-famille` montre la ligne sur le code promo sous les formules. (verify: agent)
- [ ] Un coupon que Stripe refuse de limiter (produit illisible) n'est pas créé, et la fondatrice voit le message d'erreur générique. (verify: CI)
- [ ] Le run `ci` du pull request est vert. (verify: CI)

## Out of scope

- Les codes créés avant cette mise à jour : ils restent sans limite de produit. Les Checkouts de la formule une nuit et des frais n'ont plus de champ de code, donc ils ne les réduisent pas. Les fondatrices peuvent les désactiver et les recréer.
- Un code saisi sur Berceo avant Stripe : le code reste saisi sur la page de paiement de Stripe.
- Une remise sur plusieurs paiements ou sur le renouvellement.
- Les codes créés directement dans le tableau de bord Stripe : Berceo ne les contrôle pas.
- La création des codes du lancement : les fondatrices le font, en mode live, à la promotion.

## Open questions

- Le critère AC-1 de la demande est la phrase que le bouton a écrite. Il ne décrit pas un résultat exact. Les critères suivants le précisent.
