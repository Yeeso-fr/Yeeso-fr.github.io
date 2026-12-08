# 0002. Fiches de l'annuaire dans un dépôt GitHub séparé et public

- Statut : Accepté
- Date : novembre 2026 (réunion du 2 novembre, puis choix de Manon)
- Décideuses : Houleymatou Baldé, Ambre, Manon Carbonnel
- Mise en œuvre : PR #32 et dépôt [Yeeso-fr/annuaire](https://github.com/Yeeso-fr/annuaire)

## Contexte

La page Annuaire présente les bénévoles (Bureau, Yeeso leaders, membres, soutiens) et les entreprises qui soutiennent Yeeso. Ce sont des données personnelles : chaque fiche demande un consentement écrit, et une personne doit pouvoir faire retirer la sienne, historique compris.

Plusieurs personnes doivent pouvoir gérer les fiches, sans forcément avoir accès au code du site.

## Décision

Les fiches vivent dans un **dépôt GitHub dédié**, `Yeeso-fr/annuaire`, **public** pour le moment :

- une fiche YAML par personne ou entreprise, avec sa photo ;
- un contrôle en CI (`validate`) qui refuse une fiche incomplète, trop lourde ou sans date de consentement ;
- une note RGPD et des formulaires d'issue pour l'ajout, la modification et le retrait ;
- `main` protégée (pull request et contrôle `validate` obligatoires) ; admins : équipe `yeeso-github-admin`.

Le site récupère ce dépôt au build (`actions/checkout` dans `deploy.yml`). Sans le dépôt, le site est construit sans fiche en production, et avec des données d'exemple en local.

Les fiches préparées mais sans consentement restent hors du dépôt public.

## Options écartées

- **Liste SharePoint** (proposée par Ambre) : outil propriétaire, secrets Microsoft dans la CI, export à écrire. L'équipe sait travailler avec Git.
- **Fiches dans le dépôt du site** : tout admin de l'annuaire aurait accès au code, et effacer une personne de l'historique obligerait à réécrire l'historique du site.
- **Backoffice ou base de données** : demande un serveur, ce que le site statique évite ([ADR 0001](0001-evenements-generes-au-build.md)).

## Conséquences

- Droit à l'effacement : on retire la fiche, puis on nettoie l'historique de ce seul dépôt.
- Dépôt public : aucun jeton n'est nécessaire pour le lire. Mais tout ce qui y est poussé est visible, même brièvement : ne jamais y pousser une fiche sans consentement. Si on le passe en privé, il faudra un jeton en lecture seule dans les secrets du site.
- Une modification de fiche ne se voit qu'après une reconstruction du site ([ADR 0003](0003-reconstruction-par-le-depot-de-l-annuaire.md)).
