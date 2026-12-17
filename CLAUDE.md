# Coach Hold'em

Application web d'entraînement au Texas Hold'em No-Limit, en français. React + TypeScript + Vite, Supabase pour le jeu en ligne et les comptes.

## Où trouver l'information

| Question | Où lire |
|---|---|
| Que doit faire l'application ? (règles, user stories, scénarios) | `docs/metier/` |
| Comment est organisé le code ? | `docs/technique/architecture.md` |
| Pourquoi ce choix technique ? | `docs/technique/adr/` (la liste est dans `index.md`) |
| Comment l'utilise un joueur ? | `docs/utilisateur/` |

Lis la page métier concernée avant de modifier une règle du jeu, et les ADR avant de changer une technologie ou une architecture.

## Commandes

- `npm test` : tests Vitest
- `npm run typecheck` : vérification TypeScript
- `npm run build:server` : à relancer après toute modification de `src/engine/` ou `src/online/`
- `npm run docs:check` : vérifie les ADR et leur index

## Documentation à jour

Une modification qui change un comportement ou une décision met à jour `docs/` dans le même commit. Utilise le skill `mettre-a-jour-la-doc` : il dit quelle page modifier et comment remplacer un ADR.
