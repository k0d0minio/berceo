# Spec: Se déconnecter, suspendre ou supprimer son compte depuis son profil

- ticket: JAM-651
- requests: JAM-651
- touches: src/app/(portail)/espace/famille/profil/, src/app/(portail)/espace/professionnelle/, src/components/professionnelle/, src/lib/professionnelle/, src/lib/recherche/, src/lib/reservations/, src/content/professionnelle.ts, src/components/famille/, src/lib/famille/, src/lib/auth/, src/lib/admin/accounts.ts, src/lib/admin/rules.ts, src/lib/abonnements/, src/lib/demandes/, src/db/schema.ts, drizzle/, src/app/(auth)/, src/content/famille.ts, src/content/comptes.ts, README.md, CLAUDE.md
- complexity: complex

## Problem

Sur UAT, la cliente est dans son compte famille, page « Mon profil ». Elle ne trouve pas comment suspendre, supprimer ou se déconnecter de son compte. Elle demande que ce soit simple à trouver.

Aujourd'hui, « Se déconnecter » existe seulement comme bouton dans l'en-tête de l'espace. La suspension et la suppression existent seulement pour les fondatrices, dans le back-office. Une famille ne peut ni suspendre ni supprimer son compte elle-même. C'est un comportement nouveau.

## Proposed change

Réponses de Jamie dans le chat, 2026-12-01 : Q1 une pause levée par l'utilisatrice, Q2 refus avec une garde à venir, Q3 résiliation à la fin de la période payée, Q4 résiliation à la fin de la période payée, Q5 le nom de famille tapé, Q6 les deux espaces.

- Dans les deux espaces, en bas de la page du profil, un bloc « Mon compte » montre trois actions : « Se déconnecter », « Suspendre mon compte » et « Supprimer mon compte ». Chaque action ouvre une confirmation, comme la déconnexion de l'en-tête. Famille : « Mon profil ». Professionnelle : la page de son profil dans son espace.
- « Se déconnecter » : la même action que le bouton de l'en-tête. L'utilisatrice revient sur la page de connexion.
- Une garde à venir bloque la suspension et la suppression (Q2). Le message le dit et renvoie vers ses gardes.
- « Suspendre mon compte » : une pause (Q1). Elle est déconnectée. À sa prochaine connexion, Berceo lui propose de réactiver son compte. Une suspension par les fondatrices ne change pas : l'utilisatrice ne peut pas la lever.
  - Famille : ses demandes ouvertes sont annulées, et les professionnelles ne la voient plus. Berceo résilie son abonnement à la fin de la période payée (Q4). À la réactivation, l'abonnement ne revient pas : elle peut en reprendre un.
  - Professionnelle : son profil public, sa page dans la recherche et ses disponibilités sont cachés. Ses réponses en attente sont retirées. Ses frais d'inscription restent payés.
- « Supprimer mon compte » : l'utilisatrice tape son nom de famille pour confirmer (Q5). Berceo anonymise le compte comme la suppression des fondatrices (D-136, D-137), et l'utilisatrice est déconnectée. La page de connexion lui dit que son compte est supprimé.
  - Famille : Berceo résilie son abonnement à la fin de la période payée (Q3). Stripe ne la facture plus après cette date.
  - Professionnelle : ses fichiers quittent le stockage comme pour la suppression des fondatrices. Pas de remboursement des frais d'inscription.
- Le journal des fondatrices note chaque suspension, réactivation et suppression faite par l'utilisatrice, avec elle comme auteur.
- Les textes sont dans `src/content/`, en `fr-BE`, au vouvoiement, sans « ! », « … » ni « — », et marqués `@relecture`.

## Acceptance criteria

- [ ] JAM-651#AC-1: WHEN a person opens /espace/famille/profil THE Mon profil SHALL je suis sur mon compte famille, dans "mon profil" je ne sais pas suspendre, supprimer ou me déconnecter de mon compte. ç (verify: operator)
- [ ] Sur UAT, la page du profil d'une famille et celle d'une professionnelle montrent en bas un bloc « Mon compte » avec « Se déconnecter », « Suspendre mon compte » et « Supprimer mon compte ». (verify: operator)
- [ ] « Se déconnecter » du bloc, puis la confirmation, déconnecte l'utilisatrice et ouvre la page de connexion. (verify: agent)
- [ ] Une famille ou une professionnelle avec une garde à venir ne peut ni suspendre ni supprimer son compte. Le message dit pourquoi. (verify: CI)
- [ ] Après la suspension par la famille, ses demandes ouvertes sont annulées, les professionnelles ne la voient plus, son abonnement prend fin à la fin de la période payée, et elle est déconnectée. (verify: CI)
- [ ] Après la suspension par la professionnelle, son profil public, sa page dans la recherche et ses disponibilités sont cachés, ses réponses en attente sont retirées, et elle est déconnectée. (verify: CI)
- [ ] À sa connexion suivante, une utilisatrice en pause peut réactiver son compte. Une utilisatrice suspendue par les fondatrices ne peut pas. (verify: CI)
- [ ] La suppression refuse un nom de famille faux. Avec le bon nom, le compte est anonymisé comme la suppression des fondatrices. L'abonnement d'une famille prend fin à la fin de la période payée. (verify: CI)
- [ ] Chaque suspension, réactivation et suppression par l'utilisatrice a une ligne dans le journal des fondatrices. (verify: CI)
- [ ] Les textes du bloc passent `src/content/vitrine.test.ts`. (verify: CI)
- [ ] Le run `ci` du pull request est vert. (verify: CI)

## Out of scope

- Un remboursement des frais d'inscription d'une professionnelle.
- Le menu de l'espace famille et l'en-tête : JAM-650 les traite.
- Un remboursement d'abonnement.
- Un e-mail de confirmation de la suspension ou de la suppression.
- La migration de production : elle suit `.icm/_system/features/database.md` à la promotion.

## Open questions

- Le critère AC-1 de la demande est la phrase que le bouton a écrite. Il ne décrit pas un résultat exact. Les critères suivants le précisent.
- « Se déconnecter » existe déjà dans l'en-tête. JAM-650 (pages du menu cachées) touche le même en-tête : la cliente ne voyait peut-être pas ce bouton pour la même raison.
