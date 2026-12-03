# Questions — JAM-462

### Q1. Comment les comptes de connexion de démonstration (famille, professionnelle, fondatrice) sont-ils créés sur la base locale ?
- type: single
- options: Le seed les crée lui-même sur la base locale | Un checktest les inscrit par le formulaire, puis le seed ajoute les données
- default: Le seed les crée lui-même sur la base locale, avec le mot de passe que BAXTER garde. L'inscription d'une famille passe par Stripe, donc un checktest ne peut pas la finir.
- answer: Le seed les crée lui-même sur la base locale
- note: answered in the chat

### Q2. La copie de UAT contient les comptes de test des clientes. Que fait le seed de ces données ?
- type: single
- options: Le seed les efface et garde seulement la démonstration | Le seed les garde à côté de la démonstration
- default: Le seed les efface. Le film ne montre alors que des personnes inventées.
- answer: Le seed les efface et garde seulement la démonstration
- note: answered in the chat
