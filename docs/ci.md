# Intégration continue (CI)

Ce que GitHub Actions vérifie, quand, et que faire quand une étape échoue. Les workflows sont dans [`.github/workflows/`](../.github/workflows/). Pour savoir quand le site est reconstruit et publié, voir [maintenance.md](maintenance.md).

## Vue d'ensemble

| Workflow | Se lance | Vérifie | Bloque |
|---|---|---|---|
| [**CI**](../.github/workflows/ci.yml) | Pull request vers `main` ou une branche `release/…` | Tout : lint, failles, tests, accessibilité, build, poids, CSP | Le merge (vérification requise) |
| [**Content accessibility check**](../.github/workflows/pr-content-a11y.yml) | Pull request qui touche `src/content/` | Accessibilité des articles et fiches auteur·ice modifiés | Signale le problème dans la PR |
| [**Deploy Yeeso to GitHub Pages**](../.github/workflows/deploy.yml) | Push sur `main`, chaque nuit, à la main | Lint et tests rapides, puis build et publication | La mise en ligne |
| [**QA on demand**](../.github/workflows/qa-on-demand.yml) | À la main | Accessibilité, Storybook, Lighthouse, EcoIndex | Rien : met à jour les scores affichés sur le site |
| [**Mutation tests**](../.github/workflows/mutation.yml) | À la main | Que les tests détectent vraiment les bugs (Stryker) | Rien : rapport à lire |
| [**Dependabot**](../.github/dependabot.yml) | Chaque semaine, et dès qu'une faille est publiée | Versions des dépendances et des actions GitHub | Rien : ouvre des pull requests |

`main` refuse les push directs : tout passe par une pull request, donc par la CI.

## CI d'une pull request

Une seule tâche, dans cet ordre. La première étape en échec arrête les suivantes.

| Étape | Commande | Échoue quand | Corriger en local |
|---|---|---|---|
| Lint | `pnpm lint` | Format, règle Biome, fonction trop complexe (complexité > 4) | `pnpm format`, puis découper la fonction signalée |
| Failles connues | `pnpm check:audit` | Une dépendance du site publié a une faille haute ou critique | `pnpm update <paquet>`, ou merger la PR de Dependabot |
| Tests unitaires, d'architecture et de composants | `pnpm test:coverage` | Un test échoue, ou la couverture d'`entities`, `usecases`, `infrastructure` passe sous 80 % | Lire le test en échec ; ajouter les tests manquants |
| Accessibilité et Storybook | `pnpm test:ui` (avec `pnpm dev` lancé) | Une violation axe-core (WCAG 2.2 AA, RGAA 4, bonnes pratiques) sur une page ou une story, une story cassée, ou la fiche de l'annuaire qui ne se ferme plus avec Échap | Rapport Playwright, téléchargeable dans l'onglet *Summary* du run |
| Build | `pnpm build` | Erreur de type, contenu invalide, page qui ne se génère pas | `pnpm build` |
| Poids du JavaScript | `pnpm check:bundle` (après `pnpm build`) | Une page charge plus de 600 Ko de JavaScript | Voir ci-dessous |
| Content-Security-Policy | `pnpm test:csp` (avec `pnpm start` lancé) | Le navigateur bloque une ressource du site | Voir ci-dessous |

Le test d'architecture fait partie de `pnpm test:coverage`. Il échoue quand une couche importe une couche interdite (voir [AGENTS.md](../AGENTS.md)), ou quand du code chargé par le navigateur importe Zod complet ou le moteur Font Awesome. Le message donne la chaîne d'imports en cause.

### Poids du JavaScript

Le message donne la page en cause et son poids. La cause habituelle est une bibliothèque lourde importée, directement ou non, par un composant `"use client"`. Le test d'architecture attrape déjà Zod et Font Awesome ; pour une autre bibliothèque, chercher ce que la page importe de nouveau. Ne remonter le plafond (`BUDGET_KB` dans [`scripts/check-bundle-size.mjs`](../scripts/check-bundle-size.mjs)) qu'en sachant ce qui a alourdi la page.

### Content-Security-Policy

`pnpm build` ajoute à chaque page une politique qui n'autorise que les scripts du site et quelques services nommés ([`scripts/add-csp.mjs`](../scripts/add-csp.mjs)). Le test donne l'adresse bloquée, par exemple `frame-src blocked https://…`. Si ce service est voulu (nouveau widget, vidéo, carte…), ajouter son origine à la bonne directive dans `scripts/add-csp.mjs`, avec un commentaire qui dit à quoi il sert.

### Reproduire la CI en local

```bash
pnpm lint
pnpm check:audit
pnpm test:coverage
pnpm dev          # dans un autre terminal, pour test:ui
pnpm test:ui
pnpm build        # arrêter pnpm dev avant : le port 3000 sert aux deux
pnpm check:bundle
pnpm start        # dans un autre terminal
pnpm test:csp
```

Avant chaque `git push`, [Lefthook](../lefthook.yml) lance déjà `pnpm lint` et `pnpm test`.

## Contrôle d'accessibilité du contenu

Quand une pull request ajoute ou modifie un article ou une fiche auteur·ice dans `src/content/`, ce workflow ouvre seulement ces pages-là, en thème clair et sombre, et y cherche les violations d'accessibilité (texte alternatif manquant, titres dans le désordre, contraste…). En local, avec `pnpm dev` lancé : `pnpm test:a11y:content`.

## Déploiement

Le workflow de déploiement relance le lint et les tests rapides (`test:arch-unit`, `test:component`) pour qu'une publication de nuit ne parte pas sur un code cassé, puis construit le site et Storybook (publié sous `/storybook`). Le build reçoit l'adresse du site (`PUBLIC_SITE_URL`), le sous-chemin GitHub Pages (`PAGES_BASE_PATH`) et la clé du formulaire de contact (secret `WEB3FORMS_ACCESS_KEY`). Les vérifications longues (accessibilité, poids, CSP) ont déjà été faites par la CI de la pull request.

Avant le build, il récupère aussi les fiches du dépôt public [Yeeso-fr/annuaire](https://github.com/Yeeso-fr/annuaire), sans jeton. S'il n'y arrive pas, le déploiement continue et la page Annuaire est publiée sans fiche, jamais avec les fiches d'exemple. Ce dépôt relance le déploiement quand une fiche change (événement `annuaire-updated`, voir [ADR 0003](adr/0003-reconstruction-par-le-depot-de-l-annuaire.md)).

Deux déploiements ne tournent jamais en même temps : un nouveau annule celui en cours.

## Workflows à lancer à la main

Onglet *Actions* du dépôt, choisir le workflow, puis *Run workflow*.

- **QA on demand** : lance l'accessibilité, Storybook et Lighthouse (mobile, desktop, EcoIndex) sur le site construit, puis ouvre et merge une pull request qui met à jour `src/content/qa-scores.json`, les scores affichés dans le pied de page et sur [/a-propos](https://yeeso.org/a-propos#qualite). Il utilise le secret `QA_SCORES_PAT` : une pull request ouverte avec le jeton par défaut ne déclencherait pas la CI, et ne pourrait donc jamais être mergée.
- **Mutation tests** : Stryker modifie le code des couches `entities`, `usecases` et `infrastructure` une mutation à la fois, et vérifie qu'un test échoue à chaque fois. Il échoue sous 75 % de mutations détectées. Le rapport (*mutation-report*, dans l'onglet *Summary* du run) liste les mutations non détectées : chacune est un test qui manque. À lancer après un gros changement de logique ; trop lent pour chaque pull request.

## Mises à jour des dépendances

Dependabot ouvre chaque semaine une pull request groupée pour les mises à jour mineures et correctives, et une pull request à part pour chaque mise à jour majeure ou de sécurité. Les actions GitHub (`actions/checkout`…) sont mises à jour une fois par mois. Ces pull requests passent par la même CI : si elle est verte, on peut merger.

Pour une mise à jour majeure, lire les notes de version avant de merger : elles peuvent demander des changements de code que la CI ne voit pas toujours (rendu visuel, par exemple).

## Limites connues

- **La CI ne tourne que sur les pull requests vers `main` et les branches `release/…`.** Une pull request vers une autre branche n'est pas vérifiée : lancer les commandes ci-dessus en local avant de la merger.
- **Node 22 en CI.** Utiliser la même version majeure en local évite les écarts.
- **Deux serveurs dans le même run.** Les tests d'accessibilité lisent `pnpm dev` sur le port 3000 ; la CSP et Lighthouse lisent le site construit, servi sur le port 4000 (`serve … --no-port-switching`). Un port à part évite qu'un serveur de dev resté actif soit testé à la place du site construit. En local, `CSP_BASE_URL` et `LIGHTHOUSE_BASE_URL` choisissent l'adresse testée.
- **Lighthouse n'est pas bloquant.** Ses scores varient selon la machine ; il est lancé à la main par *QA on demand*. Le plafond de JavaScript, lui, est mesuré à chaque pull request.
