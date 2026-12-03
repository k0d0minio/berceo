### Q1. Les comptes de test famille et professionnelle existent-ils sur UAT ?
- type: single
- options: Oui, les deux existent | Pas encore, je les crée avant le Build | Pas encore, vérifier sans eux
- default: Pas encore, vérifier sans eux. Le Build corrige tous les titres dans le code. L'agent vérifie l'espace admin connecté et les espaces famille et professionnelle sur leurs pages de démonstration (`/design-system/portail`). Vous vérifiez les espaces famille et professionnelle connectés quand les comptes existent.
- answer: Pas encore, vérifier sans eux
- note: Jamie, 2026-12-03: "You'll be running the checktest on the local server using the demo db"

### Q2. Les petits titres de section (taille H3, en Nunito gras) passent-ils en Comodo capitales ?
- type: single
- options: Non, ils restent en Nunito comme la DA le dit pour H3 | Oui, chaque titre de section passe en Comodo capitales
- default: Non, ils restent en Nunito comme la DA le dit pour H3. Seuls les titres à la taille H1 ou H2 sont en Comodo capitales.
- answer: Non, ils restent en Nunito comme la DA le dit pour H3
- note: Jamie, 2026-12-03: "No, stay Nunito"
