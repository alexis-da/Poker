---
title: "0009. Documentation dans le dépôt, publiée avec Docusaurus"
sidebar_position: 10
---

# 0009. Documentation dans le dépôt, publiée avec Docusaurus

**Statut** : Accepté

**Date** : 2026-12-17

## Contexte
La documentation tenait dans le README. Il manquait une spécification métier, les décisions techniques et un mode d'emploi pour les joueurs. La doc devait être lisible par un agent IA dans le dépôt, et par tous via une URL.

## Décision
La documentation est écrite en Markdown dans `docs/`. Docusaurus publie ce même dossier sur GitHub Pages à chaque push sur la branche principale. `CLAUDE.md` et le skill `mettre-a-jour-la-doc` disent à l'agent où lire et quoi mettre à jour.

## Conséquences
- Une seule source : le site lit directement `docs/`, rien n'est copié.
- La doc change dans la même pull request que le code, et l'intégration continue le vérifie.
- Le dossier `website/` ajoute des dépendances, séparées de celles de l'application.

## Options écartées
- **Notion** : hors du dépôt, l'agent n'y a pas accès facilement, et la doc n'est pas relue avec le code.
- **Wiki GitHub** : un dépôt séparé, sans relecture par pull request.
- **MkDocs** : demande Python, alors que le projet est en JavaScript.
