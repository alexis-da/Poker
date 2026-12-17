## Ce qui change

<!-- En une ou deux phrases, ce que le joueur ou le développeur verra de différent. -->

## Documentation

- [ ] Une règle métier change : la page de `docs/metier/` est à jour (règle et scénario).
- [ ] Ce que voit le joueur change : la page de `docs/utilisateur/` est à jour.
- [ ] Une décision technique change : un nouvel ADR remplace l'ancien.
- [ ] Rien de tout ça : le label « sans-doc » est ajouté.

## Vérifications

- [ ] `npm test` et `npm run typecheck` passent.
- [ ] `npm run build:server` est relancé si `src/engine/` ou `src/online/` a changé.
