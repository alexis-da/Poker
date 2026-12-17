---
title: "Comptes"
sidebar_position: 5
---

# Comptes

Le code correspondant est dans `src/account/` et `supabase/migrations/`.

## User stories

- En tant que joueur, je veux créer un compte, afin de retrouver ma progression sur tous mes appareils.
- En tant que joueur sans compte, je veux que ma progression reste sur mon appareil, afin d'utiliser l'application sans m'inscrire.

## Règles métier

| # | Règle |
|---|---|
| A1 | Un compte se crée avec un pseudo, un e-mail et un mot de passe. |
| A2 | Le compte garde les réponses aux exercices, les statistiques, l'historique d'entraînement et les réglages. |
| A3 | Sans compte, tout reste enregistré sur l'appareil. |
| A4 | À la première connexion, l'application propose de reprendre la progression de l'appareil dans le compte (« Ne la reprenez que si c'est la vôtre »). |
| A5 | Chaque joueur ne lit et n'écrit que ses propres données. |
| A6 | À la déconnexion, la progression du compte ne reste pas sur l'appareil. |
| A7 | Le pseudo du compte est repris pour jouer en ligne. |

## Scénarios

**Règle A4 : reprise de la progression**
- Étant donné un joueur qui a 200 mains jouées sur son téléphone, sans compte,
- quand il se connecte pour la première fois,
- alors l'application lui propose de reprendre ces 200 mains dans son compte, et il peut refuser.

**Règle A6 : déconnexion**
- Étant donné un joueur connecté sur l'ordinateur d'un ami,
- quand il se déconnecte,
- alors ses statistiques ne sont plus visibles sur cet ordinateur.
