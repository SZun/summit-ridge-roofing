# Business site boilerplate (roofing example)

A static, SEO-friendly business website starter built with SvelteKit, Svelte 5 and Material 3 (m3-svelte). Fork it for each company and edit the code. The example company, "Summit Ridge Roofing", is fictional.

## Requirements

- Node 24 (`nvm use`)
- pnpm via Corepack (`corepack enable`). The version is pinned in `package.json`.

## Getting started

```sh
pnpm install
pnpm exec playwright install chromium webkit   # once, for e2e tests
pnpm dev
```

## Scripts

| Script               | What it does                                                        |
| -------------------- | ------------------------------------------------------------------- |
| `pnpm dev`           | Starts the dev server                                               |
| `pnpm build`         | Builds the static site to `build/` and verifies the compiled CSS    |
| `pnpm preview`       | Serves the production build                                         |
| `pnpm test:unit`     | Runs unit and component tests in watch mode                         |
| `pnpm test:coverage` | Runs unit and component tests once, with coverage thresholds        |
| `pnpm test:e2e`      | Runs Playwright and axe accessibility tests against the build       |
| `pnpm lint`          | Runs Prettier, ESLint and Stylelint (including BEM)                 |
| `pnpm check`         | Type-checks with svelte-check                                       |
| `pnpm theme <hex>`   | Regenerates the Material 3 light and dark colors from a brand color |

## Customizing a fork

- **Business details:** `src/lib/site.ts` (name, phone, email, hours, service area, address, license)
- **Brand colors:** `pnpm theme 3f7f6e` (use your brand hex). This rewrites `src/styles/m3-theme.css`, and the axe e2e tests confirm the result meets WCAG AA contrast.
- **Typeface:** Archivo variable (`@fontsource-variable/archivo`), set through `--m3-font` in `src/styles/m3.css`. Display type uses its expanded width through the `display-type` mixin.
- **Layout and type tokens:** `src/styles/_tokens.scss`

## Deploying

`build/` is plain static files, so deploy it to any static host. CI (`.github/workflows/ci.yml`) runs lint, type checks, tests and the build. Deployment is left to each fork.

See [CONTRIBUTING.md](CONTRIBUTING.md) for engineering standards (TDD, Clean Code, SCSS + BEM).
