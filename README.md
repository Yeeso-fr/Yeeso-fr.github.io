# Yeeso

[![Website](https://img.shields.io/badge/https://yeeso.org-212F7A.svg)](https://yeeso.org)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-1F74B3.svg?logo=linkedin&logoColor=ffffff)](https://www.linkedin.com/company/yeeso-itwomen-network/)
[![Instagram](https://img.shields.io/badge/Instagram-d93175.svg?logo=instagram&logoColor=ffffff)](https://www.instagram.com/yeeso_org/)
[![Youtube](https://img.shields.io/badge/Youtube-F60104.svg?logo=youtube&logoColor=ffffff)](https://www.youtube.com/@yeeso-itwomen-network)
[![TikTok](https://img.shields.io/badge/TikTok-000000.svg?logo=tiktok&logoColor=ffffff)](https://www.tiktok.com/@yeeso.itwomen.network)
[![Email](https://img.shields.io/badge/mailto:-contact@yeeso.org-DE4033.svg)](mailto:contact@yeeso.org)
[![Donate](https://img.shields.io/badge/donate-<3-DE4033.svg)](https://www.helloasso.com/associations/yeeso)

QA scores ([detail](https://yeeso.org/a-propos#qualite)), refreshed by the `QA on demand` workflow:

[![Lighthouse Performance](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FYeeso-fr%2FYeeso-fr.github.io%2Fmain%2Fsrc%2Fcontent%2Fqa-scores.json&label=Lighthouse%20Perf&query=%24.lighthouse.performance&suffix=%25&color=success)](https://yeeso.org/a-propos#qualite)
[![Lighthouse Accessibility](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FYeeso-fr%2FYeeso-fr.github.io%2Fmain%2Fsrc%2Fcontent%2Fqa-scores.json&label=Lighthouse%20A11y&query=%24.lighthouse.accessibility&suffix=%25&color=success)](https://yeeso.org/a-propos#qualite)
[![Lighthouse Best Practices](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FYeeso-fr%2FYeeso-fr.github.io%2Fmain%2Fsrc%2Fcontent%2Fqa-scores.json&label=Best%20Practices&query=%24.lighthouse.bestPractices&suffix=%25&color=success)](https://yeeso.org/a-propos#qualite)
[![Lighthouse SEO](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FYeeso-fr%2FYeeso-fr.github.io%2Fmain%2Fsrc%2Fcontent%2Fqa-scores.json&label=SEO&query=%24.lighthouse.seo&suffix=%25&color=success)](https://yeeso.org/a-propos#qualite)
[![Axe accessibility](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FYeeso-fr%2FYeeso-fr.github.io%2Fmain%2Fsrc%2Fcontent%2Fqa-scores.json&label=Axe&query=%24.axe.score&suffix=%25&color=success)](https://yeeso.org/a-propos#qualite)
[![EcoIndex grade](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FYeeso-fr%2FYeeso-fr.github.io%2Fmain%2Fsrc%2Fcontent%2Fqa-scores.json&label=EcoIndex&query=%24.ecoindex.grade&color=success)](https://yeeso.org/a-propos#qualite)

<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->
**Table of Contents**

- [Documentation](#documentation)
- [Getting Started](#getting-started)
  - [Production preview](#production-preview)
  - [Environment variables](#environment-variables)
- [Design system](#design-system)
- [Tests](#tests)
- [Agent Skills](#agent-skills)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->


| Topic                       | Technology                         |
|-----------------------------|-------------------------------------|
| Main Framework              | Next.js (App Router)               |
| Language                    | TypeScript                         |
| Package manager             | pnpm                                |
| Linter / formatter          | Biome                               |
| Build                       | Turbopack                           |
| Design System               | Storybook + Vite                    |
| Style                       | Native CSS                          |
| Content                     | MDX with Zod & gray-matter          |
| Pre-push                    | Lefthook                            |
| Unit / component tests      | Vitest                              |
| Accessibility tests         | Playwright + Axe-core               |
| Performance tests           | Playwright + Lighthouse             |
| Environmental impact tests  | Playwright + Lighthouse + EcoIndex  |

![Next.js badge](https://img.shields.io/badge/Next.js-000000?style=flat&logo=nextdotjs)
![TypeScript badge](https://img.shields.io/badge/Typescript-000000?style=flat&logo=typescript)
![pnpm badge](https://img.shields.io/badge/PNPM-000000?style=flat&logo=pnpm)
![Biome badge](https://img.shields.io/badge/Biome-000000?style=flat&logo=biome)
![Turbopack badge](https://img.shields.io/badge/Turbopack-000000?style=flat&logo=turbopack)
![Storybook badge](https://img.shields.io/badge/Storybook-000000?style=flat&logo=storybook)
![Native CSS badge](https://img.shields.io/badge/Native%20CSS-000000?style=flat&logo=css)
![MDX badge](https://img.shields.io/badge/MDX-000000?style=flat&logo=markdown)
![Zod badge](https://img.shields.io/badge/Zod-000000?style=flat&logo=zod)
![Lefthook badge](https://img.shields.io/badge/Lefthook-000000?style=flat&logo=lefthook)

## Documentation

- [Mettre à jour le site](docs/maintenance.md) : ce qui se rafraîchit tout seul (événements, annuaire), ce qui passe par une pull request, et les secrets à renouveler.
- [Décisions d'architecture (ADR)](docs/adr/README.md).
- [Contribuer au blog](CONTRIBUTING.md).

## Getting Started

First, run the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Production preview

This site uses `output: "export"`, so `pnpm start` serves the static `out/` directory instead of running `next start` (which doesn't support static exports):

```bash
pnpm build
pnpm start
```

Open [http://localhost:3000](http://localhost:3000) to see the production build.

### Environment variables

`.env.production` (gitignored) is only read by `pnpm build`/`pnpm start` — Next.js does **not** load it for `pnpm dev`:

| Variable | Purpose |
|---|---|
| `PUBLIC_SITE_URL` | Canonical site URL used for metadata (e.g. `og:url`) |
| `PAGES_BASE_PATH` | GitHub Pages sub-path — only set in CI, leave unset locally |
| `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` | [Web3Forms](https://web3forms.com/) access key powering the contact form (static site, no backend). Get one for free by submitting `contact@yeeso.org` at web3forms.com — inlined into the client bundle at build time, so it's expected to be public. |

## Design system

First, run the development server:

```bash
pnpm storybook
```

Open [http://localhost:6006](http://localhost:6006) with your browser to see the result.

## Tests

What CI runs, when, and how to fix a failing step: [docs/ci.md](docs/ci.md) (in French).

Unit tests (Vitest, architecture layer rules):

```bash
pnpm test
```

Coverage of the layers holding the logic (`entities`, `usecases`, `infrastructure`), which must stay at 80 % or more (checked in CI). The HTML report is written to `coverage/index.html`:

```bash
pnpm test:coverage
```

Mutation tests (Stryker): checks that the unit tests catch bugs, not only run the code. Fails below a 75 % mutation score; also runs on demand in CI (`Mutation tests` workflow). The report is written to `reports/mutation/index.html`:

```bash
pnpm test:mutation
```

Storybook component tests (Vitest, browser mode) + accessibility tests (Playwright + Axe-core) — requires `pnpm dev` to be running for the accessibility part:

```bash
pnpm test:ui
```

Accessibility check scoped to the `.mdx` articles/authors you just wrote or edited (see [Content](#content)) — also requires `pnpm dev` to be running:

```bash
pnpm test:a11y:content
```

Lighthouse performance/accessibility/SEO audits, plus an EcoIndex (environmental impact) pass — requires a **production build**, scores measured against `pnpm dev` are misleadingly low:

```bash
pnpm build
pnpm start       # must be running
pnpm test:lighthouse
```

Playwright tests generate an HTML report at `playwright-report/index.html`, viewable with:

```bash
npx playwright show-report
```

`test:ui` and `test:lighthouse` also run on demand in CI via the `QA on demand` GitHub Actions workflow (`workflow_dispatch` — triggered manually from the Actions tab, not on every push). That workflow also regenerates `src/content/qa-scores.json` (via `pnpm qa:scores`), which feeds the Lighthouse/Axe/EcoIndex badges shown in the site's footer and on the [/a-propos](https://yeeso.org/a-propos) page.

## Content

Blog articles and author profiles live in `src/content` as `.mdx` files. See [CONTRIBUTING.md](./CONTRIBUTING.md) for how to add or edit one.

## Agent Skills

This project uses Agent Skills to provide specialized instructions to AI assistants. These skills help ensure consistency and quality across the codebase.

Available skills:

- [Accessibility](.agents/skills/accessibility/SKILL.md): Rules and project conventions for RGAA-aligned accessibility.
- [Front-end CSS conventions](.agents/skills/front/SKILL.md): BEM naming and CSS nesting-depth rules for `src/ui-kit`.
