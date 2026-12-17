---
title: "0004. Jeu en ligne avec Supabase : le serveur fait foi"
sidebar_position: 5
---

# 0004. Jeu en ligne avec Supabase : le serveur fait foi

**Statut** : Accepté

**Date** : 2026-11-23

## Contexte
Le jeu en ligne demande un serveur : si un navigateur mélangeait les cartes ou validait les actions, un joueur pourrait tricher. Le projet n'avait pas de serveur, et devait rester simple à héberger.

## Décision
Le jeu en ligne utilise Supabase : PostgreSQL pour l'état des tables, Realtime pour prévenir les navigateurs, et une fonction Deno `table` qui mélange avec un tirage cryptographique, distribue et valide chaque action.

## Conséquences
- Aucun serveur à maintenir soi-même.
- La fonction réutilise le moteur, regroupé par `npm run build:server`. Il faut relancer cette commande après chaque modification du moteur.
- Les étapes automatiques (bots, temps écoulé, main suivante) sont demandées par les navigateurs présents. Le serveur ne les applique qu'une fois, et seulement à leur heure.

## Options écartées
- **Firebase** : pas de SQL ni de règles d'accès par ligne aussi simples.
- **Un serveur Node avec WebSocket** : un serveur de plus à héberger et surveiller.
