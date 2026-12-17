---
title: "Coach et entraînement"
sidebar_position: 3
---

# Coach et entraînement

Le code correspondant est dans `src/engine/coach.ts`, `src/trainers/` et `src/training/`.

## User stories

- En tant que joueur, je veux qu'un coach juge chacune de mes décisions, afin de comprendre mes erreurs.
- En tant que joueur, je veux m'entraîner sur des exercices ciblés, afin de travailler un point précis.
- En tant que joueur, je veux savoir quels exercices faire en priorité, afin de progresser là où je suis faible.

## Règles métier : le coach

| # | Règle |
|---|---|
| C1 | Le coach s'appuie sur l'équité (Monte Carlo), les cotes du pot, les outs (règle du 2 et du 4) et les ranges d'ouverture préflop. |
| C2 | Chaque décision est notée **bon**, **discutable** ou **erreur**, avec une explication. |
| C3 | Trois modes : conseils visibles avant de jouer, correction après coup, coach désactivé. |
| C4 | L'équité affichée est calculée contre des mains aléatoires, puis ajustée face aux mises : c'est un repère, pas une lecture de l'adversaire. |
| C5 | Pas de coach dans le jeu en ligne. |

## Règles métier : exercices et recommandations

| # | Règle |
|---|---|
| E1 | Cinq exercices, aux questions illimitées : ranges d'ouverture, outs, cotes du pot, quelle main gagne, équité de duels classiques. |
| E2 | Chaque réponse aux exercices et chaque décision jugée par le coach est enregistrée : compétence, verdict, variante, date. |
| E3 | Le score d'une compétence combine son taux d'erreur sur 30 jours, la récence et le nombre d'essais. |
| E4 | Une erreur perd la moitié de son poids en 7 jours. |
| E5 | Une erreur isolée ne suffit pas à recommander une compétence. |
| E6 | Quand les erreurs se concentrent sur une variante (UTG, tirage ventral…), l'exercice s'ouvre **ciblé** sur cette variante. |
| E7 | Les compétences jamais travaillées sont proposées dans « À découvrir ». |
| E8 | L'historique d'entraînement est gardé 120 jours. |

## Scénarios

**Règle C2 : notation d'une décision**
- Étant donné un joueur au bouton avec une main hors de sa range d'ouverture,
- quand il relance,
- alors le coach note la décision « erreur » et explique la range conseillée.

**Règles E3 et E6 : entraînement ciblé**
- Étant donné un joueur qui s'est trompé plusieurs fois cette semaine sur des tirages ventraux,
- quand il ouvre l'accueil,
- alors l'exercice « Compter ses outs » est recommandé en premier, ciblé sur les tirages ventraux, avec un bandeau « Entraînement ciblé ».

**Règle E5 : erreur isolée**
- Étant donné un joueur avec une seule erreur sur les cotes du pot,
- quand l'application calcule les recommandations,
- alors cette compétence n'est pas recommandée en priorité.
