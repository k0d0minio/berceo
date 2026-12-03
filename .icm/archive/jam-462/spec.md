# Spec: berceo · a local demo database: every role and a full, realistic data set

- ticket: JAM-462
- requests: none
- touches: scripts/demo/, src/lib/demo/, package.json, README.md, CLAUDE.md, .icm/environments.md, .icm/setup/local-demo-database.md, .icm/local/checktest/
- complexity: complex

## Problem

J veut filmer la plateforme pour les fondatrices (film `berceo-demo-2026-11`, w-20261121-019).
La moitié connectée ne se filme pas aujourd'hui en local. Le serveur local lit la base UAT, une
famille publie une demande seulement avec un abonnement actif, et aucune base ne contient des
données de démonstration complètes.

Portée choisie par J le 2026-12-02 : « A: Neon branch ». J a fermé la première version (PR #142,
avec une route de connexion de démonstration) le 2026-11-21 : « too complex ». Cette version n'a
pas de route de contournement. La connexion passe par la boîte `test+` que BAXTER lit.

## Proposed change

- Une commande crée la branche Neon `local` du projet `uat-berceo`, ou la remet à zéro depuis UAT.
  Elle écrit les adresses de cette branche dans `.env.local`, applique les migrations, puis
  remplit la base.
- Une commande remplit la base de démonstration : des fondatrices, des familles, des
  professionnelles validées, des demandes, des réponses, des conversations, des gardes, des avis,
  des favoris, des abonnements, des crédits et des documents. Toutes les personnes sont inventées.
- Les comptes de connexion sont les comptes de checktest `test+berceo-<rôle>@jamienisbet.com`.
  La commande imprime quel compte a quel rôle et quelles données.
- Un checktest se connecte sur le serveur local avec le mot de passe et le code de la boîte `test+`,
  comme sur UAT.

## Acceptance criteria

- [ ] `npm run demo:db` crée la branche Neon `local` de `uat-berceo` si elle n'existe pas, la remet à zéro depuis UAT si elle existe, écrit ses adresses dans `.env.local`, applique les migrations et lance le seed. (verify: operator)
- [ ] Le seed refuse de s'exécuter quand l'adresse de la base n'est pas un point d'accès de la branche Neon `local`, donc sur UAT, sur la base des previews et en production, et quand `VERCEL_ENV` existe. Un test montre chaque refus. (verify: CI)
- [ ] `npm run demo:seed` remplit la base en français : au moins deux fondatrices, des familles avec chacun des quatre abonnements et une Une nuit, au moins six professionnelles validées dans au moins quatre communes avec profil, photo et tarif, une professionnelle en attente de validation, des demandes d'une nuit et régulières, des horaires adaptés, des réponses, des conversations avec messages, des gardes dans chaque état, des annulations, des avis, des favoris, des crédits et des documents. (verify: operator)
- [ ] Aucune personne réelle : noms inventés, photos générées ou sous licence libre, adresses `test+berceo-*@jamienisbet.com` seulement. Un test vérifie chaque adresse du jeu de données. (verify: CI)
- [ ] Le seed peut s'exécuter à nouveau : il remplace les données de démonstration et ne crée pas de doublon. (verify: operator)
- [ ] Le seed imprime pour chaque compte de connexion son adresse, son rôle et ses données principales, sans mot de passe. (verify: operator)
- [ ] Un checktest se connecte sur le serveur local comme famille, comme professionnelle et comme fondatrice avec le code de la boîte `test+`, et voit les données de démonstration. (verify: agent)
- [ ] Le seed n'appelle ni Stripe, ni Resend. Il n'appelle Neon et Neon Auth que pour la branche `local`. Le serveur local n'envoie un e-mail qu'à une adresse `test+berceo-*` de démonstration. (verify: CI)
- [ ] Le README, `.icm/environments.md` et l'acte `.icm/setup/local-demo-database.md` disent comment créer, remplir et remettre à zéro la base de démonstration. (verify: operator)

## Out of scope

- Aucune route ni interrupteur de connexion sans e-mail (critère 4 du ticket, remplacé par la portée A de J le 2026-12-02).
- Aucun appel à Stripe : l'abonnement de démonstration est une ligne de la base, sans client Stripe réel.
- Aucune modification de UAT, de la base des previews ou de la production.
- Aucun changement du schéma de la base et aucune migration.
- Le film lui-même (w-20261121-019).

## Open questions

- Q1 (J, 2026-12-03) : le seed crée lui-même les comptes de connexion famille, professionnelle et fondatrice sur la branche `local`.
- Q2 (J, 2026-12-03) : le seed efface les données copiées de UAT sur la branche `local` et garde seulement la démonstration.

- Les mots de passe des comptes de connexion restent dans les données de BAXTER, jamais dans ce repo (`.icm/setup/checktest-accounts.md`). Le seed les lit dans l'environnement pour une seule commande.
- La clé de l'API Neon vient du trousseau de BAXTER pour une seule commande. Aucun fichier ne la contient.
