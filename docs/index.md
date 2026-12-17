---
title: "Documentation de Coach Hold'em"
slug: /
sidebar_position: 1
---

# Documentation de Coach Hold'em

Coach Hold'em est une application web d'entraînement au Texas Hold'em No-Limit (6-max), entièrement en français.

Cette documentation est rangée dans le dépôt, dans le dossier `docs/`. Le même contenu est publié en ligne avec Docusaurus.

| Partie | Pour qui | Contenu |
|---|---|---|
| [Spécification métier](metier/index.md) | Équipe, PO, agent IA | Ce que fait l'application : règles, user stories, scénarios |
| [Documentation technique](technique/architecture.md) | Développeurs, agent IA | Architecture et décisions (ADR) |
| [Mode d'emploi](utilisateur/demarrer.md) | Joueurs | Comment utiliser l'application |

## Garder la documentation à jour

La règle tient en une phrase : **une modification qui change un comportement ou une décision change la doc dans la même pull request.**

| Ce qui change | Ce qu'on met à jour |
|---|---|
| Une règle du jeu, du coach, du jeu en ligne ou des comptes | La page de la [spécification métier](metier/index.md) concernée |
| Ce que voit ou fait le joueur | La page du [mode d'emploi](utilisateur/demarrer.md) concernée |
| Une décision technique | Un **nouvel** ADR qui remplace l'ancien (voir [les ADR](technique/adr/index.md)) |

Trois garde-fous le vérifient :
- le modèle de pull request contient une case à cocher « documentation » ;
- l'intégration continue signale une pull request qui modifie le code métier sans toucher `docs/` ;
- l'intégration continue construit le site : un lien cassé ou un ADR mal rempli fait échouer la vérification.
