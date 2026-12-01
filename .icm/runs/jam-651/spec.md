# Spec: Mon profil famille : se déconnecter, suspendre ou supprimer son compte

- ticket: JAM-651
- requests: JAM-651
- touches: src/app/(portail)/espace/famille/profil/, src/components/famille/, src/lib/famille/, src/lib/auth/, src/lib/admin/accounts.ts, src/lib/admin/rules.ts, src/lib/abonnements/, src/lib/demandes/, src/db/schema.ts, drizzle/, src/app/(auth)/, src/content/famille.ts, src/content/comptes.ts, README.md, CLAUDE.md
- complexity: complex

## Problem

Sur UAT, la cliente est dans son compte famille, page « Mon profil ». Elle ne trouve pas comment suspendre, supprimer ou se déconnecter de son compte. Elle demande que ce soit simple à trouver.

Aujourd'hui, « Se déconnecter » existe seulement comme bouton dans l'en-tête de l'espace. La suspension et la suppression existent seulement pour les fondatrices, dans le back-office. Une famille ne peut ni suspendre ni supprimer son compte elle-même. C'est un comportement nouveau.

## Proposed change

Les réponses aux questions de la pull request remplacent les choix par défaut ci-dessous.

- En bas de « Mon profil », un bloc « Mon compte » montre trois actions : « Se déconnecter », « Suspendre mon compte » et « Supprimer mon compte ». Chaque action ouvre une confirmation, comme la déconnexion de l'en-tête.
- « Se déconnecter » : la même action que le bouton de l'en-tête. La famille revient sur la page de connexion.
- « Suspendre mon compte » (Q1, Q2, Q4) : une pause. Berceo refuse si une garde est à venir et le dit. Sinon, ses demandes ouvertes sont annulées, les professionnelles ne la voient plus et elle est déconnectée. À sa prochaine connexion, Berceo lui propose de réactiver son compte. Son abonnement continue.
- « Supprimer mon compte » (Q2, Q3, Q5) : Berceo refuse si une garde est à venir et le dit. Sinon, la famille tape son nom de famille pour confirmer. Berceo résilie son abonnement Stripe tout de suite, sans remboursement. Puis Berceo anonymise le compte comme la suppression des fondatrices (D-136, D-137) et la déconnecte. La page de connexion lui dit que son compte est supprimé.
- Le journal des fondatrices note chaque suspension, réactivation et suppression faite par la famille, avec la famille comme auteur.
- La suspension des fondatrices ne change pas : une famille suspendue par Berceo ne peut pas lever cette suspension elle-même.
- Les textes sont dans `src/content/`, en `fr-BE`, au vouvoiement, sans « ! », « … » ni « — », et marqués `@relecture`.
- Les professionnelles ne reçoivent pas ces actions dans ce ticket (Q6).

## Acceptance criteria

- [ ] JAM-651#AC-1: WHEN a person opens /espace/famille/profil THE Mon profil SHALL je suis sur mon compte famille, dans "mon profil" je ne sais pas suspendre, supprimer ou me déconnecter de mon compte. ç (verify: operator)
- [ ] Sur UAT, « Mon profil » d'une famille montre en bas un bloc « Mon compte » avec « Se déconnecter », « Suspendre mon compte » et « Supprimer mon compte ». (verify: operator)
- [ ] « Se déconnecter » du bloc, puis la confirmation, déconnecte la famille et ouvre la page de connexion. (verify: agent)
- [ ] Une famille avec une garde à venir ne peut ni suspendre ni supprimer son compte. Le message dit pourquoi. (verify: CI)
- [ ] Après la suspension par la famille, ses demandes ouvertes sont annulées, la recherche et les demandes des professionnelles ne la montrent plus, et elle est déconnectée. (verify: CI)
- [ ] À sa connexion suivante, une famille en pause peut réactiver son compte. Une famille suspendue par les fondatrices ne peut pas. (verify: CI)
- [ ] La suppression refuse un nom de famille faux. Avec le bon nom, le compte est anonymisé comme la suppression des fondatrices, et l'abonnement actif est résilié chez Stripe. (verify: CI)
- [ ] Chaque suspension, réactivation et suppression par la famille a une ligne dans le journal des fondatrices. (verify: CI)
- [ ] Les textes du bloc passent `src/content/vitrine.test.ts`. (verify: CI)
- [ ] Le run `ci` du pull request est vert. (verify: CI)

## Out of scope

- Les mêmes actions pour les professionnelles (Q6) : un ticket suivant.
- Le menu de l'espace famille et l'en-tête : JAM-650 les traite.
- Un remboursement d'abonnement.
- Un e-mail de confirmation de la suspension ou de la suppression.
- La migration de production : elle suit `.icm/_system/features/database.md` à la promotion.

## Open questions

- Le critère AC-1 de la demande est la phrase que le bouton a écrite. Il ne décrit pas un résultat exact. Les critères suivants le précisent.
- « Se déconnecter » existe déjà dans l'en-tête. JAM-650 (pages du menu cachées) touche le même en-tête : la cliente ne voyait peut-être pas ce bouton pour la même raison.
