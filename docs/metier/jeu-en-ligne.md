---
title: "Jeu en ligne"
sidebar_position: 4
---

# Jeu en ligne

Le code correspondant est dans `src/online/` et `supabase/`. Les choix techniques sont dans les [ADR 0004 à 0006](../technique/adr/index.md).

## User stories

- En tant qu'hôte, je veux créer une table privée et partager un code, afin de jouer avec mes amis.
- En tant qu'invité, je veux rejoindre une table avec un code ou un lien, afin de m'asseoir sans compte.
- En tant que joueur, je veux être sûr que personne ne voit mes cartes, afin de jouer à armes égales.

## Règles métier

| # | Règle |
|---|---|
| L1 | Une table privée accueille de 2 à 6 joueurs. Elle a un code de 5 caractères et un lien à partager. |
| L2 | L'hôte peut compléter les places libres avec des bots. |
| L3 | Chaque joueur commence avec 100 BB (1 000 jetons, blindes 5/10). |
| L4 | Les blindes montent toutes les 6 mains : 5/10, 10/20, 15/30, 25/50, 50/100, 75/150, 100/200… |
| L5 | Un joueur a 30 secondes pour agir. La main suivante commence 5 secondes après la fin de la précédente. |
| L6 | Un joueur qui quitte la table, ou qui laisse passer deux fois son temps, est joué automatiquement (check ou passe) jusqu'à son retour. |
| L7 | Partie à élimination, avec un classement final. Seul l'hôte peut lancer « Rejouer ». |
| L8 | Le serveur fait foi : il mélange (tirage cryptographique), distribue et valide chaque action. |
| L9 | Aucun joueur ne peut lire les cartes cachées des autres. |
| L10 | Une table inactive depuis 2 jours est supprimée. |

## Scénarios

**Règle L6 : joueur absent**
- Étant donné un joueur qui laisse passer son temps deux fois,
- quand c'est de nouveau à lui de parler,
- alors le serveur checke pour lui s'il le peut, sinon il se couche.

**Règle L8 : action hors de son tour**
- Étant donné une partie en cours où ce n'est pas à Léa de parler,
- quand Léa envoie une relance,
- alors le serveur refuse l'action et l'état de la table ne change pas.

**Règle L9 : cartes cachées**
- Étant donné une main en cours entre Léa et Omar,
- quand Léa lit l'état de la table,
- alors elle voit ses deux cartes, et celles d'Omar restent de dos jusqu'à l'abattage.
