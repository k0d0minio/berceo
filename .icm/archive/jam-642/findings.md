# Findings jam-642

## F1. Les titres des espaces connectés ne sont pas vérifiés connecté

- kind: follow-up
- date: 2026-12-02
- source: Jamie, chat, 2026-12-02 : « make a follow up ticket to check the fonts in the signed in portal. I'll pick that ticket up once I've had time to setup your users for testing »
- title: Espaces connectés : vérifier les titres (Comodo, coupures de mots) avec les comptes de test
- filed: JAM-660 (Triage, related to JAM-642)

### Problem
JAM-642 retire la césure des titres et garde chaque mot entier. Les pages publiques sont vérifiées de 320 px à 1280 px. Dans les espaces connectés, seul l'espace admin est vu, sur UAT, avant la fusion : quatre titres y coupent un mot (« ABONNE-MENTS », « SIGNALE-MENTS », « RESERVA-TIONS », « ADMINISTRA-TIVES »). Les espaces famille et professionnelle ne sont pas vus : il n'existe pas de compte de test famille ni professionnelle. La police Comodo (JAM-640) n'est pas vue connecté.

### Proposed changes
1. Jamie crée les comptes de test famille et professionnelle (`.icm/setup/checktest-accounts.md`).
2. Une checktest se connecte avec chaque rôle et prend chaque page des trois espaces, sur un téléphone de 360 px et sur une tablette.
3. Corriger chaque titre qui coupe un mot, déborde ou n'est pas en Comodo. Environ 30 titres écrits à la main n'utilisent pas `KeepWords` (`src/components/ui/keep-words.tsx`).

### Acceptance criteria
- AC-1 : connecté en famille, en professionnelle et en admin, aucun titre ne coupe un mot en fin de ligne, de 320 px à 1280 px.
- AC-2 : aucun « ? » ni « : » ne reste seul au début d'une ligne de titre.
- AC-3 : les titres H1 et H2 des trois espaces sont en Comodo, en capitales.
- AC-4 : aucun titre ne déborde de l'écran.

### Outcome
Les trois espaces connectés suivent la même règle que le site public. La règle est vérifiée par une checktest, pas seulement dans le code.
