---
title: "0003. Interface avec Radix Themes et React Bits"
sidebar_position: 4
---

# 0003. Interface avec Radix Themes et React Bits

**Statut** : Accepté

**Date** : 2026-11-22

## Contexte
La première interface était faite à la main. Elle manquait de cohérence (boutons, onglets, curseurs) et d'accessibilité.

## Décision
Tous les composants d'interface viennent de Radix Themes (licence MIT). Quelques effets viennent de React Bits, copiés dans `src/components/reactbits/` avec leur licence.

## Conséquences
- Une interface cohérente et accessible, avec un mode sombre.
- Les composants React Bits ne peuvent pas être revendus seuls (licence MIT + Commons Clause).
- Le style passe par le thème Radix et des classes CSS.

## Options écartées
- **Material UI** : un style plus marqué, plus lourd à personnaliser.
- **Garder les composants maison** : trop de travail pour un résultat moins accessible.
