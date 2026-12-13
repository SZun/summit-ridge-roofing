# CLAUDE.md

A static (prerendered) SvelteKit business-site boilerplate. It is forked per company, and the example is a roofing company. Keep it simple: forks customize by editing code, not config layers.

**Follow [CONTRIBUTING.md](CONTRIBUTING.md) exactly.** That covers TDD, Clean Code, SCSS + BEM and accessibility.

## Stack

SvelteKit 3 / Svelte 5 runes / TypeScript strict / Vite 8, `adapter-static`, m3-svelte (Material 3), SCSS (`sass-embedded`), Vitest (node + jsdom), Playwright + axe, ESLint, Prettier, Stylelint, pnpm, Node 24.

## Commands

- `pnpm dev`: dev server
- `pnpm test:unit`: Vitest in watch mode
- `pnpm test:coverage`: Vitest once, with coverage thresholds
- `pnpm test:e2e`: Playwright against `pnpm build && pnpm preview`
- `pnpm lint`, `pnpm format`, `pnpm check`
- `pnpm theme <brand> <accent>`: regenerate the Material color roles and the CTA color in `src/styles/m3-theme.css`
- `pnpm icons`: render the home-screen icons from `src/lib/assets/favicon.svg`

## Phone layout

The site has four pages (`/`, `/services`, `/projects`, `/about`), listed in `src/lib/navigation.ts`. Below 840px (`@include below(md)`) they sit in an app-like shell: a pinned top bar, bottom tabs with a floating estimate button (`BottomNav.svelte`), cards on one canvas, and a full-screen estimate sheet. Wide windows get the same pages with top links, and the sheet as a centered panel. `EstimateSheet.svelte` is the only estimate form: the layout opens it for every link to `#estimate`, and a link's `data-service` preselects the service. Same DOM for both; never fork components by device.

## Gotchas

- m3-svelte docs ship in `node_modules/m3-svelte/llms/`. Read the component page before using a component.
- m3-svelte components take no `class` prop. Style our wrappers, never Material internals.
- `src/styles/m3.css` must stay plain CSS (native `@function`/`@apply`).
- SvelteKit 3 config lives in `vite.config.ts` (`sveltekit({ ... })`); there is no `svelte.config.js`.
- Prerendering fails on broken in-page anchors (`#contact` must exist).
- e2e color-scheme tests must set `colorScheme` before navigation (`test.use`), or axe catches mid-transition colors.
