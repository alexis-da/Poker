---
title: "0006. Numéro de version contre les écritures concurrentes"
sidebar_position: 7
---

# 0006. Numéro de version contre les écritures concurrentes

**Statut** : Accepté

**Date** : 2026-11-23

## Contexte
Plusieurs navigateurs peuvent demander la même étape automatique en même temps (un bot qui joue, un temps écoulé). Sans protection, une action pourrait être appliquée deux fois.

## Décision
Chaque table a une colonne `version`. La fonction SQL `save_table` n'écrit que si la version n'a pas changé depuis la lecture. Sinon, le serveur relit la table et recommence, jusqu'à 4 fois.

## Conséquences
- Une action n'est jamais appliquée deux fois.
- Pas de verrou qui bloquerait les autres joueurs.
- Le serveur doit savoir recommencer une action.

## Options écartées
- **Verrou en base (`select … for update`)** : bloque les autres requêtes, et plus difficile avec les appels de Supabase.
- **Une seule file d'attente côté serveur** : demande un serveur toujours allumé.
