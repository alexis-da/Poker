---
title: "Règles du jeu"
sidebar_position: 2
---

# Règles du jeu

S'applique à la table contre les bots et au jeu en ligne. Le code correspondant est dans `src/engine/game.ts`.

## User stories

- En tant que joueur, je veux jouer une partie complète de Texas Hold'em No-Limit contre des bots, afin de m'entraîner sans risque.
- En tant que joueur, je veux affronter des bots aux styles différents, afin d'apprendre à adapter mon jeu.

## Règles métier

| # | Règle |
|---|---|
| J1 | Une table compte de 2 à 6 joueurs. |
| J2 | Petite et grosse blindes sont posées avant la distribution. Le bouton tourne d'une place à chaque main. |
| J3 | Une relance est au moins égale à la mise ou relance précédente. |
| J4 | Un joueur peut faire tapis pour moins que la mise à suivre. |
| J5 | Quand un joueur fait tapis pour moins que les autres, un pot annexe est créé. |
| J6 | Une mise que personne ne suit est rendue à son auteur. |
| J7 | À l'abattage, la meilleure combinaison de 5 cartes parmi 7 gagne ; à égalité, le pot est partagé. |
| J8 | Partie à élimination, sans recave : un joueur sans jetons quitte la table. |
| J9 | La partie se termine quand le joueur n'a plus de jetons (avec sa place) ou quand il a tous les jetons. |
| J10 | Les bots ont 4 profils : Roc (serré-passif), Régulier (serré-agressif), Agressif (large-agressif), Station (large-passif). |

## Scénarios

**Règle J5 : pot annexe**
- Étant donné trois joueurs, dont A avec 100 jetons et B et C avec 500 jetons,
- quand A fait tapis et que B et C misent chacun 300,
- alors le pot principal vaut 300 et se joue entre A, B et C, et le pot annexe vaut 400 et se joue entre B et C.

**Règle J6 : mise non suivie**
- Étant donné B qui mise 200 au river,
- quand tous les autres joueurs se couchent,
- alors B récupère sa mise de 200 et remporte le pot d'avant sa mise.

**Règle J8 : élimination**
- Étant donné un bot qui perd ses derniers jetons,
- quand la main suivante commence,
- alors ce bot n'est plus à la table et on ne lui propose pas de recave.
