---
title: "0002. Moteur de poker pur, hasard et heure injectés"
sidebar_position: 3
---

# 0002. Moteur de poker pur, hasard et heure injectés

**Statut** : Accepté

**Date** : 2026-11-22

## Contexte
Les règles du poker (déroulé d'une main, pots annexes, évaluation des mains, équité) sont la partie la plus délicate de l'application. Elles doivent être testées en profondeur, y compris par des simulations de milliers de mains.

## Décision
Le moteur (`src/engine/`) est écrit en TypeScript pur, sans React, sans stockage et sans réseau. Le hasard arrive par un paramètre `rng`, et l'heure par un paramètre `now`.

## Conséquences
- Les tests sont rapides et déterministes : ils utilisent `seededRng`.
- Le même moteur tourne dans le navigateur et sur le serveur Deno du jeu en ligne.
- Chaque fonction qui tire au hasard doit recevoir `rng` en paramètre.

## Options écartées
- **Utiliser une bibliothèque de poker existante** : peu sont en TypeScript, et aucune ne gère le coach ni les explications en français.
- **Appeler `Math.random` directement** : les tests ne seraient plus reproductibles.
