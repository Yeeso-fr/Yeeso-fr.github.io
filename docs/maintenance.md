# Mettre à jour le site

Le site est statique : chaque page est générée au moment du build (`pnpm build`), puis publiée sur GitHub Pages par le workflow [`deploy.yml`](../.github/workflows/deploy.yml). Une information affichée n'est donc à jour qu'après une reconstruction du site.

## Quand le site est-il reconstruit ?

| Déclencheur | Quand | Pourquoi |
|---|---|---|
| Push sur `main` | À chaque merge | Code, textes, articles |
| Reconstruction de nuit | Tous les jours à 4 h UTC (5 h en hiver, 6 h en été, heure de Paris) | Nouveaux événements Meetup et nouvelles vidéos des playlists YouTube |
| Dépôt de l'annuaire | À chaque modification d'une fiche sur sa branche `main` | Annuaire à jour sans attendre la nuit ([ADR 0003](adr/0003-reconstruction-par-le-depot-de-l-annuaire.md)) |
| À la main | Onglet *Actions* > *Deploy Yeeso to GitHub Pages* > *Run workflow* | Forcer une mise à jour tout de suite |

## Ce qui se met à jour tout seul

### Événements et vidéos

Lue au build, sans clé d'API ([ADR 0001](adr/0001-evenements-generes-au-build.md)) :

- **Prochains meetups** : flux iCal public du groupe Meetup (`MEETUP_ICAL_URL`). Le lieu, le format (en ligne ou sur place) et l'image viennent de la page de chaque événement. Pour ajouter un meetup, il suffit de le publier sur Meetup.
- **Replays** : flux RSS de la playlist YouTube « Conférences & Masterclass » (`YOUTUBE_REPLAYS_PLAYLIST_ID`). Pour ajouter un replay, il suffit de l'ajouter à la playlist. Les miniatures sont copiées dans le site au build.
- **Interviews IT Women** : playlist YouTube du même nom (`YOUTUBE_INTERVIEWS_PLAYLIST_ID`), affichée sur la catégorie « Nos rôles modèles » du blog (`/articles/category/nos-roles-modeles`).
- **Pitch mon job** : playlist YouTube du même nom (`YOUTUBE_PITCH_MON_JOB_PLAYLIST_ID`), affichée sur la page Éducation.
- Pour ces deux playlists aussi, il suffit d'ajouter une vidéo sur YouTube : le site montre les 6 plus récentes. Le flux RSS de YouTube ne donne que les 15 dernières vidéos d'une playlist.
- Si Meetup ou YouTube ne répond pas, le build continue : la page affiche alors de simples liens vers Meetup et YouTube, et les sections de vidéos disparaissent.

Les adresses sont dans [`src/config/social-links.ts`](../src/config/social-links.ts).

### Annuaire

Les fiches vivent dans le dépôt [Yeeso-fr/annuaire](https://github.com/Yeeso-fr/annuaire) ([ADR 0002](adr/0002-annuaire-dans-un-depot-separe.md)). Ajouts, modifications et retraits se font là-bas, par pull request, en suivant son README. Le site se reconstruit tout seul après le merge.

Une fiche invalide ou sans consentement est écartée sans casser le build.

## Ce qui se met à jour par une pull request sur ce dépôt

| Contenu | Où |
|---|---|
| Articles du blog et auteur·ices | `src/content/` (voir [CONTRIBUTING.md](../CONTRIBUTING.md)) |
| Leaders et villes des antennes | [`src/config/antenna-leaders.ts`](../src/config/antenna-leaders.ts). Le nombre d'antennes affiché sur le site en découle. **La carte de France est une image** (`public/img/carte-antennes.webp` et `carte-antennes-sm.webp`, 840 et 744 px de large) avec le nom des villes dessiné dedans, sans fichier source : la retoucher aussi quand une antenne ouvre ou ferme. |
| Bureau, leaders de squads, leaders en photo sur l'accueil | [`src/config/team.ts`](../src/config/team.ts), photos dans `public/img/photos/team/` |
| Logos du bandeau « Ils collaborent avec Yeeso » | [`src/config/partners.ts`](../src/config/partners.ts), logos dans `public/img/logos/` |
| Signataire du livre (Élisabeth Moreno) | [`src/config/book-endorsement.ts`](../src/config/book-endorsement.ts) |
| Questions de la FAQ | [`faq-items.tsx`](../src/ui-kit/components/templates/FaqSection/faq-items.tsx) |
| Catégories du blog | `ARTICLE_CATEGORIES` dans [`src/entities/articles/articles.ts`](../src/entities/articles/articles.ts) |
| Liens externes (HelloAsso, Meetup, YouTube, Conference Hall, formulaire Brevo de la newsletter…) | [`src/config/social-links.ts`](../src/config/social-links.ts) |
| Scores qualité (Lighthouse, axe, EcoIndex) | Workflow *QA on demand*, lancé à la main : il ouvre une PR avec `src/content/qa-scores.json` |

## Secrets et jetons à surveiller

Un jeton expiré ne fait pas tomber le site, mais une mise à jour automatique s'arrête. Notez la date d'expiration ici à chaque renouvellement.

| Secret | Dépôt | Sert à | Expiration | Si expiré |
|---|---|---|---|---|
| `SITE_DISPATCH_TOKEN` | `Yeeso-fr/annuaire` | Reconstruire le site quand une fiche change | **7 décembre 2027** (créé le 7 décembre 2026, pour un an) | Le workflow *Mettre à jour le site* de l'annuaire échoue (erreur 401) ; le site prend la modification à la reconstruction de nuit |
| `WEB3FORMS_ACCESS_KEY` | Ce dépôt | Envoi du formulaire de contact (compte Web3Forms de contact@yeeso.org) | Pas d'expiration | Le formulaire affiche une erreur et propose d'écrire à contact@yeeso.org |
| `QA_SCORES_PAT` | Ce dépôt ou l'organisation | PR des scores qualité par *QA on demand* | **à compléter** (secret introuvable dans le dépôt : sans doute au niveau de l'organisation) | Le workflow *QA on demand* échoue ; rien d'autre n'est touché |

### Renouveler `SITE_DISPATCH_TOKEN`

1. Sur GitHub : *Settings* > *Developer settings* > *Personal access tokens* > *Fine-grained tokens* > *Generate new token*.
2. *Resource owner* : `Yeeso-fr`. *Repository access* : *Only select repositories* > `Yeeso-fr/Yeeso-fr.github.io` (le dépôt du **site**, que le jeton doit déclencher).
3. *Permissions* > *Repository permissions* > *Contents* : *Read and write* (exigé par l'API `repository_dispatch`). Rien d'autre.
4. Choisir une expiration (un an au plus), puis générer.
5. Dans le dépôt **de l'annuaire** : *Settings* > *Secrets and variables* > *Actions* > `SITE_DISPATCH_TOKEN` > *Update secret*.
6. Vérifier : modifier une fiche sur `main` de l'annuaire, puis regarder l'onglet *Actions* du site.
7. Mettre à jour la date d'expiration dans le tableau ci-dessus, et un rappel dans un agenda partagé un mois avant.

## Sécurité et poids des pages

La CI d'une pull request vérifie deux choses en plus des tests (détail de toutes les étapes : [ci.md](ci.md)) :

- **Failles connues** (`pnpm check:audit`) : elle échoue si une dépendance utilisée par le site publié a une faille de gravité haute ou critique. La correction est presque toujours une mise à jour : `pnpm update <paquet>`, ou attendre la pull request de Dependabot.
- **Poids du JavaScript** (`pnpm check:bundle`, après `pnpm build`) : elle échoue si une page charge plus de 600 Ko de JavaScript. Le message donne la page en cause ; la cause habituelle est une bibliothèque lourde importée dans un composant `"use client"`. Ne remontez le plafond (`BUDGET_KB` dans `scripts/check-bundle-size.mjs`) qu'en sachant ce qui a alourdi la page.

- **Content-Security-Policy** (`pnpm test:csp`, sur le site construit) : chaque page porte une politique qui n'autorise que les scripts du site et quelques services nommés (Web3Forms pour le contact, YouTube pour les replays). Elle bloque un script injecté par erreur ou par une attaque. **Pour ajouter un service externe** (widget, vidéo, carte…), ajoutez son origine dans `scripts/add-csp.mjs`, sinon le navigateur le bloque et ce test échoue en donnant l'adresse bloquée.

Dependabot (`.github/dependabot.yml`) ouvre chaque semaine une pull request groupée pour les mises à jour mineures, et tout de suite une pour une faille publiée. Les `overrides` de `pnpm-workspace.yaml` corrigent des failles dans des outils de développement ; retirez-les quand les paquets qui les embarquent sont à jour (`pnpm audit` doit rester propre).

Deux avertissements de `pnpm audit` (sans `--prod`) sont acceptés : `zod` 3 embarqué par l'outil Lighthouse et `minimatch` embarqué par Stryker. Ils ne servent qu'en développement et ne lisent que nos propres fichiers.

## Décisions d'architecture

Les choix structurants sont expliqués dans [`docs/adr/`](adr/).
