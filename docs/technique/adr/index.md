---
title: "Les ADR"
sidebar_position: 1
---

# Les décisions d'architecture (ADR)

Un ADR (Architecture Decision Record) note une décision technique : son contexte, le choix fait, ses conséquences et les options écartées.

## Liste

| N° | Décision | Statut |
|---|---|---|
| [0001](0001-consigner-les-decisions.md) | Consigner les décisions dans des ADR | Accepté |
| [0002](0002-moteur-pur-hasard-injecte.md) | Moteur de poker pur, hasard et heure injectés | Accepté |
| [0003](0003-interface-radix-themes.md) | Interface avec Radix Themes et React Bits | Accepté |
| [0004](0004-supabase-serveur-fait-foi.md) | Jeu en ligne avec Supabase : le serveur fait foi | Accepté |
| [0005](0005-cartes-cachees-par-la-base.md) | Cartes cachées protégées par la base | Accepté |
| [0006](0006-version-ecritures-concurrentes.md) | Numéro de version contre les écritures concurrentes | Accepté |
| [0007](0007-progression-sur-l-appareil.md) | Progression enregistrée sur l'appareil | Remplacé par 0008 |
| [0008](0008-progression-dans-le-compte.md) | Progression dans un compte Supabase | Accepté |
| [0009](0009-documentation-dans-le-depot.md) | Documentation dans le dépôt, publiée avec Docusaurus | Accepté |
| [0010](0010-use-cases-et-clean-architecture.md) | Découper le code en use cases (clean architecture) | Proposé |

## Changer de décision

**Un ADR accepté ne se réécrit pas.** Il garde la trace de ce qui a été décidé, et pourquoi.

Pour changer de décision :
1. Copier le [modèle](modele.md) dans un nouveau fichier, avec le numéro suivant.
2. Expliquer dans « Contexte » ce qui a changé depuis l'ancienne décision.
3. Dans l'ancien ADR, remplacer seulement la ligne de statut par « Remplacé par NNNN ».
4. Mettre à jour le tableau ci-dessus.

Exemple : l'[ADR 0007](0007-progression-sur-l-appareil.md) (tout sur l'appareil) est remplacé par l'[ADR 0008](0008-progression-dans-le-compte.md) (comptes).

## Les statuts

| Statut | Sens |
|---|---|
| Proposé | En discussion, pas encore appliqué |
| Accepté | Appliqué dans le code |
| Remplacé par NNNN | Une décision plus récente le remplace |
| Abandonné | Proposé puis refusé |

Le script `npm run docs:check` vérifie que chaque ADR a un statut valide, que « Remplacé par » pointe vers un ADR existant, et que chaque ADR est dans ce tableau.
