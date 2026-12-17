---
title: "0008. Progression dans un compte Supabase"
sidebar_position: 9
---

# 0008. Progression dans un compte Supabase

**Statut** : Accepté

**Date** : 2026-12-02

## Contexte
Remplace l'[ADR 0007](0007-progression-sur-l-appareil.md). Les joueurs voulaient retrouver leur progression sur leur téléphone et leur ordinateur. Supabase était déjà en place pour le jeu en ligne.

## Décision
Un compte facultatif (pseudo, e-mail, mot de passe) avec Supabase Auth. Les statistiques et réglages vont dans `profiles.data`, l'historique dans `training_events`. Sans compte, tout reste sur l'appareil, comme avant.

## Conséquences
- La progression suit le joueur sur tous ses appareils.
- À la première connexion, l'application propose de reprendre la progression de l'appareil.
- Les règles d'accès par ligne protègent les données de chaque joueur.
- La confirmation par e-mail est désactivée : sans serveur d'e-mails, les joueurs ne recevraient pas le lien.

## Options écartées
- **Garder la synchronisation par claude.ai** : elle ne marche que dans la version publiée sur claude.ai.
- **Un serveur de comptes maison** : du travail en plus, alors que Supabase est déjà là.
