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

| Script                        | What it does                                                                      |
| ----------------------------- | --------------------------------------------------------------------------------- |
| `pnpm dev`                    | Starts the dev server                                                             |
| `pnpm build`                  | Builds the static site to `build/` and verifies the compiled CSS                  |
| `pnpm preview`                | Serves the production build                                                       |
| `pnpm test:unit`              | Runs unit and component tests in watch mode                                       |
| `pnpm test:coverage`          | Runs unit and component tests once, with coverage thresholds                      |
| `pnpm test:e2e`               | Runs Playwright and axe accessibility tests against the build                     |
| `pnpm lint`                   | Runs Prettier, ESLint and Stylelint (including BEM)                               |
| `pnpm check`                  | Type-checks with svelte-check                                                     |
| `pnpm theme <brand> <accent>` | Regenerates the Material 3 light and dark colors from a brand color and an accent |
| `pnpm icons`                  | Renders the home-screen icons from `src/lib/assets/favicon.svg`                   |

## Customizing a fork

- **Business details:** `src/lib/site.ts` (name, phone, email, hours, storm line, service area, address, license). Colorado has no statewide roofing license, so the example names the cities that license it; use whatever your state or city issues.
- **Trust signals:** `trustSection` in `src/lib/content.ts` holds example figures. Replace them with your real rating, the manufacturer programs you belong to and your lender's terms.
- **Pages:** `src/routes/` holds the four pages; `src/lib/navigation.ts` lists them for the phone's bottom tabs and the desktop's top links.
- **Page copy:** `src/lib/content.ts` (services, reviews, steps, towns, questions). The reviews are examples: replace them with real ones before going live.
- **Brand colors:** `pnpm theme 1f3a5f e8892b` (your brand hex, then an accent hex). This rewrites `src/styles/m3-theme.css`. The brand color drives the Material roles, and the accent becomes the call-to-action color (`--app-cta`) used only on estimate buttons. The axe e2e tests confirm the result meets WCAG AA contrast.
- **Favicon:** edit the colors in `src/lib/assets/favicon.svg` to match, then run `pnpm icons`.
- **Typeface:** Archivo variable (`@fontsource-variable/archivo`), set through `--m3-font` in `src/styles/m3.css`. Components set type through the `type()` mixin.
- **Layout and type tokens:** `src/styles/_tokens.scss`

## Deploying

`build/` is plain static files, so it runs on any static host. CI (`.github/workflows/ci.yml`) runs lint, type checks, tests and the build.

**GitHub Pages** is set up in `.github/workflows/deploy.yml`, which deploys every push to `main`. To turn it on, go to the repo's **Settings → Pages** and set **Source** to **GitHub Actions**. The site is served at `https://<user>.github.io/<repo-name>/`. The workflow passes `BASE_PATH=/<repo-name>` to the build. Leave it unset for a custom domain or another host.

The estimate form stays in demo mode until `PUBLIC_CONTACT_ENDPOINT` is set at build time (see `.env.example`).

See [CONTRIBUTING.md](CONTRIBUTING.md) for engineering standards (TDD, Clean Code, SCSS + BEM).
