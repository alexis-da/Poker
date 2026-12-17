---
name: mettre-a-jour-la-doc
description: Met à jour la documentation de docs/ après une modification de Coach Hold'em. À utiliser quand on change une règle du jeu, du coach, du jeu en ligne ou des comptes, ce que voit le joueur, ou une décision technique (technologie, architecture, stockage, sécurité).
---

# Mettre à jour la documentation

## 1. Repérer ce qui a changé

| Ce qui change dans le code | Page à mettre à jour |
|---|---|
| `src/engine/game.ts`, `bot.ts` (déroulé d'une main, bots) | `docs/metier/regles-du-jeu.md` |
| `src/engine/coach.ts`, `src/trainers/`, `src/training/` | `docs/metier/coach-et-entrainement.md` |
| `src/online/`, `supabase/functions/`, migrations des tables `rooms*` | `docs/metier/jeu-en-ligne.md` |
| `src/account/`, migrations des tables `profiles` et `training_events` | `docs/metier/comptes.md` |
| Un écran, un libellé, un raccourci dans `src/views/` | La page de `docs/utilisateur/` concernée |
| Un dossier, une dépendance entre dossiers | `docs/technique/architecture.md` |

## 2. Mettre à jour une page métier

- Modifier la règle dans le tableau, en gardant son numéro (J3, L5…). Une nouvelle règle prend le numéro suivant.
- Mettre à jour ou ajouter le scénario « Étant donné… quand… alors… » correspondant.
- Vérifier que le test de `tests/` qui couvre ce scénario existe et passe.

## 3. Changer une décision technique

Une décision technique change quand on remplace une technologie, un mode de stockage, une règle de sécurité ou une règle d'architecture.

1. Ne jamais réécrire un ADR accepté.
2. Créer `docs/technique/adr/NNNN-titre-court.md` à partir de `modele.md`, avec le numéro suivant.
3. Dans « Contexte », dire quel ADR est remplacé et ce qui a changé.
4. Dans l'ancien ADR, changer seulement la ligne de statut : `**Statut** : Remplacé par NNNN`.
5. Mettre à jour le tableau de `docs/technique/adr/index.md`.
6. Lancer `npm run docs:check`.

Une simple correction (faute, lien) se fait directement, sans nouvel ADR.

## 4. Style

- En français, phrases courtes, tableaux plutôt que longs paragraphes.
- Pas de code dans la spécification métier ni dans le mode d'emploi.
- Les liens entre pages sont relatifs (`../technique/adr/index.md`) : le site Docusaurus échoue sur un lien cassé.
