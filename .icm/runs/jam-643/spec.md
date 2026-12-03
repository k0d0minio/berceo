# Spec: Ajouter les icônes des réseaux sociaux dans le footer

- ticket: JAM-643
- requests: JAM-643
- touches: src/components/shell/public-footer.tsx, src/components/berceo-icons.tsx, src/content/common.ts, src/lib/reseaux/config.ts, src/lib/reseaux/config.test.ts, README.md, CLAUDE.md
- complexity: trivial

## Problem

Le pied de page public ne montre aucun lien vers les réseaux sociaux de Berceo. Le client
veut des icônes cliquables qui pointent chacune vers le compte officiel. Le ticket ne
donne pas les adresses des comptes (label « Waiting on content »).

## Proposed change

Le pied de page public montre une rangée d'icônes de réseaux sociaux, sous l'accroche.
Chaque icône est un lien vers le compte officiel de Berceo, ouvert dans un nouvel onglet.
Chaque icône a un nom accessible en français (par exemple « Berceo sur Instagram »). Les
icônes sont blanches sur le sauge, sans couleur de marque, comme le reste du pied de page.
Les adresses sont dans un seul fichier de configuration. Une adresse vide cache son icône.
Si toutes les adresses sont vides, la rangée n'existe pas. Aucune adresse n'est inventée.
Les deux adresses restent vides dans ce ticket (Q2, Jamie, 2026-12-03) : aucune icône
n'apparaît avant qu'un petit ticket ne les remplisse.

## Acceptance criteria

- [ ] JAM-643#AC-1: WHEN a person opens / THE Garde de nuit nourrisson en Belgique, à domicile | Berceo SHALL Ajouter les icônes des réseaux sociaux dans le footer (verify: agent)
- [ ] When an address is set, the footer of every public page shows the icon of that network as a link to that address, with a French accessible name. (verify: CI)
- [ ] When an address is empty, the footer shows no icon and no link for that network. When all addresses are empty, the footer shows no row of icons. (verify: CI)
- [ ] Each link opens in a new tab with `rel="noopener noreferrer"`. (verify: CI)
- [ ] The icons are white on the sage band, with no brand colour and no shadow. (verify: operator)
- [ ] The configuration file holds no invented address: each address is empty until Berceo gives it. (verify: operator)

## Out of scope

- The real addresses of the accounts: Berceo gives them (Q2). A later small ticket fills them.
- LinkedIn, TikTok and other networks (Q1).
- Social icons in the header, the portal or the e-mails.
- Share buttons on a page, embedded feeds, and Open Graph changes.

## Open questions

- none. Q1: Instagram and Facebook. Q2: the addresses stay empty. Both answered by Jamie in the chat on 2026-12-03.
