# 0003. Reconstruction du site par le dépôt de l'annuaire, avec un jeton à renouveler

- Statut : Accepté
- Date : décembre 2026
- Décideuse : Manon Carbonnel
- Mise en œuvre : PR #32 (`deploy.yml`) et workflow `notify-site.yml` du dépôt de l'annuaire

## Contexte

Les fiches de l'annuaire sont dans un autre dépôt ([ADR 0002](0002-annuaire-dans-un-depot-separe.md)). Sans rien faire, une fiche modifiée n'apparaît qu'à la reconstruction de nuit. On veut qu'elle soit en ligne quelques minutes après le merge.

Un workflow ne peut pas déclencher un workflow d'un autre dépôt avec le jeton automatique `GITHUB_TOKEN` : il faut un jeton personnel.

## Décision

- Le workflow `notify-site.yml` de l'annuaire, lancé quand `personnes/` ou `entreprises/` change sur `main`, envoie un événement `repository_dispatch` de type `annuaire-updated` au dépôt du site.
- `deploy.yml` écoute cet événement et reconstruit le site.
- Le jeton est un **fine-grained personal access token** :
  - limité au seul dépôt du site ;
  - permission *Contents : Read and write*, la seule que demande l'API `repository_dispatch` ;
  - rangé dans le secret `SITE_DISPATCH_TOKEN` du dépôt **de l'annuaire** ;
  - avec une **date d'expiration** : la procédure de renouvellement et la date en cours sont dans [`docs/maintenance.md`](../maintenance.md#secrets-et-jetons-à-surveiller).
- Si le secret est absent, le workflow s'arrête avec un avertissement, sans erreur.

## Options écartées

- **Reconstruction de nuit seule** : simple, mais une correction urgente (un retrait de fiche, par exemple) attendrait jusqu'au lendemain.
- **Jeton classique (« classic »)** : il donne accès à tous les dépôts de la personne qui le crée.
- **GitHub App** : plus de configuration, pour un seul appel.
- **Jeton sans expiration** : un jeton oublié resterait valable indéfiniment s'il fuitait.

## Conséquences

- Le jeton est lié au compte de la personne qui l'a créé : si elle quitte l'organisation, il cesse de fonctionner. Le recréer avec un autre compte admin.
- **À l'expiration**, le workflow de l'annuaire échoue (erreur 401) et GitHub prévient par email l'auteur du push. Le site n'est pas cassé : il prend les changements à la reconstruction de nuit. Renouveler le jeton (procédure dans `docs/maintenance.md`).
- Le jeton peut écrire dans le dépôt du site : ne jamais l'utiliser ailleurs que dans ce secret.
