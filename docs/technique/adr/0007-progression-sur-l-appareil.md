---
title: "0007. Progression enregistrée sur l'appareil"
sidebar_position: 8
---

# 0007. Progression enregistrée sur l'appareil

**Statut** : Remplacé par 0008

**Date** : 2026-11-23

## Contexte
L'application devait fonctionner sans serveur ni compte, y compris en une seule page HTML.

## Décision
Les statistiques et réglages sont dans `localStorage`. L'historique d'entraînement est dans IndexedDB, via Dexie, gardé 120 jours. Dans la version publiée sur claude.ai, l'historique va dans la base privée du compte claude.ai.

## Conséquences
- Aucune inscription, aucune donnée envoyée à un serveur.
- La progression est perdue si on change d'appareil ou de navigateur.

## Options écartées
- **Un compte obligatoire** : un frein pour essayer l'application.
