# Spec: Frais d'inscription de 14,90 € pour les professionnelles

- ticket: JAM-630
- requests: JAM-630
- touches: src/db/schema.ts, drizzle/, src/lib/frais-inscription/, src/app/(portail)/espace/professionnelle/, src/app/api/webhooks/stripe/route.ts, src/app/(portail)/admin/dossiers/, src/app/(portail)/admin/utilisateurs/, src/content/professionnelle.ts, src/content/admin.ts, src/content/vitrine.test.ts, CLAUDE.md, README.md, .icm/setup/
- complexity: complex

## Problem

Au départ, l'inscription des professionnelles devait être gratuite. Les fondatrices ont reçu beaucoup de messages de professionnelles qui veulent rejoindre Berceo. Elles veulent maintenant des frais d'inscription de 14,90 €, avec un texte qui les justifie (tarif préférentiel de lancement). Aujourd'hui, Berceo ne demande aucun paiement à une professionnelle.

## Proposed change

Réponses de Jamie dans le chat, 2026-12-01 : Q1 après la validation, Q2 pas de remboursement automatique, Q3 dispensées, Q4 sans « ! », émojis gardés.


- Après la validation de son dossier par les fondatrices, la professionnelle paie les frais d'inscription avant d'accéder aux demandes (réponse Q1). Son espace montre alors un bloc « Frais d'inscription » : le texte de la cliente, le montant de 14,90 € et un bouton qui ouvre Stripe Checkout. L'inscription et l'envoi du dossier ne changent pas.
- Le paiement est un paiement unique par Stripe Checkout, comme la formule une nuit des familles. Le webhook Stripe existant enregistre le paiement. Un retour de Stripe sans paiement confirmé ne marque pas les frais comme payés.
- Une professionnelle validée sans frais payés ou dispensés ne peut pas ouvrir les demandes, les gardes, les disponibilités ni les messages, ni répondre à une demande. Ces pages l'envoient vers le bloc de paiement de son espace. Son profil et son dossier restent ouverts.
- Les professionnelles qui ont envoyé leur dossier avant cette mise à jour sont dispensées des frais (réponse Q3). La migration les marque « dispensée ».
- Pas de remboursement automatique (réponse Q2). Les fondatrices remboursent dans Stripe si elles le veulent. Avec la réponse Q1, une professionnelle paie seulement après la validation : un refus de dossier ne touche donc pas des frais payés.
- Les fondatrices voient l'état des frais de chaque professionnelle : « payés » avec la date, « dispensée » ou « non payés ». L'état est dans la file de vérification (liste et dossier) et dans la fiche du compte.
- Le texte de l'étape reprend les mots de la cliente. Le point d'exclamation devient un point, les émojis restent (réponse Q4). `@relecture` sur ce texte.
- Les conditions générales des professionnelles mises à jour ne sont pas encore disponibles. Le bloc de paiement montre une ligne d'attente visible et marquée `@relecture` à la place du lien vers ces conditions. Le texte réel arrive dans un ticket suivant.

### Règle du dépôt que ce ticket remplace

- Le test de prix de `src/content/vitrine.test.ts` et la règle de `CLAUDE.md` (« no price but the four subscriptions, the one-night plan at 14,75 €, 130 € and 3 % ») refusent 14,90 €. Décision de Jamie, 2026-12-01 : JAM-630 est dans le périmètre du lancement. Le test et la règle acceptent 14,90 € pour les frais d'inscription des professionnelles, et seulement ce nouveau prix.

### Dépendance

- Le prix de 14,90 € est un prix Stripe que Jamie crée, en mode test puis en mode live. Son identifiant est dans la variable d'environnement `STRIPE_PRICE_INSCRIPTION_PRO`, dans Vercel, jamais dans git. Un nouvel acte de `.icm/setup/` le décrit. Sans cette variable, le bloc montre un message d'erreur clair et ne marque rien comme payé.

## Acceptance criteria

- [ ] JAM-630#AC-1: WHEN a person opens /inscription-famille THE Inscription famille : garde de nuit pour votre bébé SHALL Peux-tu ajouter des frais d'inscription chez les pro stp? de base on voulait que ce soit gratuit mais on a déjà reçu bea (verify: operator)
- [ ] Sur UAT, une nouvelle professionnelle envoie son dossier sans payer. Après la validation par une fondatrice, son espace montre le bloc « Frais d'inscription » avec le texte de la cliente et 14,90 €. (verify: operator)
- [ ] Sur UAT, elle paie avec une carte de test Stripe. Elle revient sur Berceo, le bloc disparaît, et elle peut ouvrir les demandes. (verify: operator)
- [ ] Une professionnelle validée sans paiement confirmé ne peut pas ouvrir les demandes, les gardes, les disponibilités ni les messages, ni répondre à une demande. (verify: CI)
- [ ] Un événement du webhook rejoué ne crée pas un deuxième paiement et ne change rien deux fois. (verify: CI)
- [ ] Un Checkout expiré ou un paiement échoué laisse les frais « non payés ». (verify: CI)
- [ ] Une professionnelle dont le dossier était envoyé avant la migration est « dispensée » et garde l'accès à son espace. (verify: CI)
- [ ] Les fondatrices voient l'état des frais (payés avec la date, dispensée, non payés) dans la file de vérification et dans la fiche du compte. (verify: operator)
- [ ] Le test de prix de `src/content/vitrine.test.ts` accepte 14,90 € et refuse toujours tout autre nouveau prix. (verify: CI)
- [ ] Le run `ci` du pull request est vert. (verify: CI)

## Out of scope

- Le texte des conditions générales des professionnelles mises à jour : il n'est pas encore disponible. Une ligne d'attente le remplace.
- Un remboursement automatique, et le suivi d'un remboursement fait dans Stripe.
- Un code promo sur les frais d'inscription (JAM-629 traite les codes promo).
- Un e-mail de confirmation du paiement (JAM-631 traite les e-mails automatiques).
- Un autre montant que 14,90 €, et une date de fin du tarif de lancement : le ticket n'en donne pas.
- La création du prix dans Stripe et la variable dans Vercel : Jamie le fait.
- La migration de production : elle suit `.icm/_system/features/database.md` à la promotion.

## Open questions

- Le critère AC-1 de la demande est la phrase que le bouton a écrite. Il ne décrit pas un résultat exact. Les critères suivants le précisent.
