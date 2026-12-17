---
title: "Architecture"
sidebar_position: 1
---

# Architecture

## Vue d'ensemble

| Partie | Technologie | Où |
|---|---|---|
| Application web | React 18, TypeScript, Vite, Radix Themes | `src/` |
| Moteur de poker | TypeScript pur, sans dépendance | `src/engine/` |
| Jeu en ligne et comptes | Supabase : PostgreSQL, Auth, Realtime, fonction Deno `table` | `supabase/` |
| Stockage sans compte | `localStorage` (statistiques, réglages), IndexedDB via Dexie (historique) | `src/store/`, `src/training/` |
| Tests | Vitest | `tests/` |

## Les dossiers de `src/`

| Dossier | Rôle |
|---|---|
| `engine/` | Moteur pur et testé : cartes, évaluateur, équité, ranges, déroulé d'une main, bots, coach, outs |
| `data/` | Ranges d'ouverture 6-max et table d'équité préflop |
| `trainers/` | Générateurs de questions des exercices |
| `training/` | Historique d'entraînement et recommandations |
| `store/` | Statistiques et réglages |
| `account/` | Comptes : connexion, profil, synchronisation |
| `online/` | Jeu en ligne : règles de table, service, client Supabase, temps réel |
| `views/` | Écrans React |

## Règles de dépendance

- Le moteur (`engine/`) n'importe ni React, ni Supabase, ni le stockage ([ADR 0002](adr/0002-moteur-pur-hasard-injecte.md)).
- `online/service.ts` et `online/logic.ts` n'importent que le moteur : ils sont regroupés dans `supabase/functions/table/service.js` par `npm run build:server` et tournent sur le serveur Deno.
- Seuls `account/` et `online/` utilisent le client Supabase.

## Flux d'une action en ligne

1. Le joueur clique sur une action dans l'écran `views/online/`.
2. `online/client.ts` envoie la requête HTTP à la fonction Supabase `table`.
3. La fonction vérifie le jeton de connexion, puis appelle `handle` (`online/service.ts`).
4. `handle` charge la table, applique l'action avec le moteur, et enregistre avec `save_table` ([ADR 0006](adr/0006-version-ecritures-concurrentes.md)).
5. Supabase Realtime prévient les navigateurs des joueurs ([ADR 0004](adr/0004-supabase-serveur-fait-foi.md)).

## Les décisions

Les choix techniques et leurs raisons sont dans les [ADR](adr/index.md).
