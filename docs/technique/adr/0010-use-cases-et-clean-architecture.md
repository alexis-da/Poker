---
title: "0010. Découper le code en use cases (clean architecture)"
sidebar_position: 11
---

# 0010. Découper le code en use cases (clean architecture)

**Statut** : Proposé

**Date** : 2026-12-17

## Contexte
La fonction `handle` du jeu en ligne regroupe 7 actions dans un `switch` de 91 lignes. Les écrans appellent directement le stockage. Le code ne montre pas les actions du joueur.

## Décision
Proposition : un use case par action du joueur (`PlayTurnUseCase`, `JoinTableUseCase`…), rangé par fonctionnalité. Les use cases dépendent d'interfaces de repository ; les implémentations Supabase et navigateur sont à part, dans un dossier `infrastructure/`.

## Conséquences
- Chaque action se teste seule, avec des repositories en mémoire.
- Les dossiers montrent ce que fait l'application.
- Plus de fichiers, et un niveau d'indirection en plus.

## Options écartées
- **Garder `handle`** : de plus en plus difficile à lire à chaque nouvelle action.
