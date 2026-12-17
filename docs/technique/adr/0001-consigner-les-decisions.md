---
title: "0001. Consigner les décisions dans des ADR"
sidebar_position: 2
---

# 0001. Consigner les décisions dans des ADR

**Statut** : Accepté

**Date** : 2026-12-17

## Contexte
Les choix techniques de Coach Hold'em n'étaient écrits nulle part, sauf en partie dans le README. Un nouveau développeur, ou un agent IA, ne pouvait pas savoir pourquoi le code est fait ainsi, ni s'il pouvait changer une décision.

## Décision
Chaque décision technique importante est notée dans un ADR, dans `docs/technique/adr/`. Un ADR accepté ne se réécrit pas : une nouvelle décision le remplace.

## Conséquences
- On sait pourquoi le code est fait ainsi, et depuis quand.
- L'historique des décisions reste lisible, même quand elles changent.
- Il faut prendre le temps d'écrire un ADR à chaque décision importante.

## Options écartées
- **Tout écrire dans le README** : il devient trop long, et on perd l'historique des décisions.
- **Ne rien écrire** : la connaissance reste dans la tête de l'auteur.
