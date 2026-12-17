---
title: "0005. Cartes cachées protégées par la base"
sidebar_position: 6
---

# 0005. Cartes cachées protégées par la base

**Statut** : Accepté

**Date** : 2026-11-23

## Contexte
La clé Supabase du navigateur est publique. N'importe qui peut donc interroger la base directement : cacher les cartes dans l'interface ne suffit pas.

## Décision
La base garde l'état complet dans `room_secrets`, que les joueurs ne peuvent pas lire. Elle publie une vue sans cartes cachées dans `rooms.public`. Chaque joueur ne peut lire que sa propre ligne de `room_hands`, grâce aux règles d'accès par ligne (RLS).

## Conséquences
- La sécurité ne dépend pas du code du navigateur.
- Chaque nouvelle table doit avoir ses règles d'accès par ligne.
- La fonction serveur utilise la clé `service_role`, qui ne doit jamais apparaître dans `.env` ni dans le code du site.

## Options écartées
- **Filtrer les cartes dans la fonction serveur seulement** : la base resterait lisible avec la clé publique.
- **Chiffrer les cartes** : plus complexe, pour le même résultat.
