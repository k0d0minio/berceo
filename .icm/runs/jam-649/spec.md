# Spec: dans mon compte administratrice, lorsque je clique sur un utilisateur je devrais

- ticket: JAM-649
- requests: JAM-649
- touches: src/app/(portail)/admin/utilisateurs/[id]/page.tsx, src/lib/admin/accounts.ts, src/content/admin.ts, src/lib/famille/, src/components/admin/
- complexity: standard

## Problem

A founder opens a user from « Utilisateurs ». The account page shows the identity, a short summary and the activity. It does not show all of the user's information, and it does not show the professional's photo and documents. These are only on the verification file, behind the status badge. The client says: « J'ai pas tout ».

## Proposed change

The account page of a user shows all of the user's information in one place.

- A professional: her whole profile (profession, complementary training, communes, radius, night rate, extra-hour rate, presentation text, INAMI number when her profession needs it), her photo and each document she sent, each read on the page as on the verification file. A clear link « Voir le dossier de vérification » goes to the file, where the decisions stay.
- A family: her commune, her full address (Q1, Jamie, 2026-12-03), and her short context line.
- An empty field shows « Non renseigné ». No document shows the empty state.
- A deleted account shows no profile, no photo and no document.

## Acceptance criteria

- [ ] JAM-649#AC-1: WHEN a person opens /admin/utilisateurs/hidden THE Rôle Pro E-mail \[email\] Téléphone +32491122544 Compte créé le 1 octobre 2026 État Actif Dossier Profil validé Profession SHALL dans mon compte administratrice, lorsque je clique sur un utilisateur je devrais retrouver l'ensemble de ses infos + ses (verify: agent)
- [ ] WHEN an admin opens the account page of a professional THE page SHALL show her whole profile: profession, complementary training, communes, radius, night rate, extra-hour rate, presentation text, and the INAMI number when her profession needs it. (verify: agent)
- [ ] WHEN an admin opens the account page of a professional with a photo THE page SHALL show the photo. (verify: agent)
- [ ] WHEN an admin opens the account page of a professional THE page SHALL show each document she sent, readable on the page, or the empty state when she sent none. (verify: agent)
- [ ] WHEN an admin opens the account page of a professional THE page SHALL have a link to her verification file. (verify: agent)
- [ ] WHEN an admin opens the account page of a family THE page SHALL show her commune, her full address and her context line, or « Non renseigné » for an empty field. (verify: agent)
- [ ] WHEN an admin opens the account page of a deleted account THE page SHALL show no profile, no address, no photo and no document. (verify: CI)
- [ ] WHEN a person who is not an admin opens an account page THE server SHALL answer 404, as today. (verify: CI)

## Out of scope

- No decision (validate, refuse, ask for changes) on the account page. The decisions stay on the verification file.
- No edit of the user's information by the founders.
- No change to the list « Utilisateurs ».

## Open questions

- Q1 (Jamie, 2026-12-03): yes, the founders see a family's full address on her account page.
- Q2 (Jamie, 2026-12-03): a professional's photo and documents show on the account page itself, read only.
- The AC-1 line of the request is the raw text of the request button. It is kept as it is. The criteria below it make it exact.
