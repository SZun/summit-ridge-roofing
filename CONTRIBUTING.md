# Contributing

These standards apply to every change, by humans and AI agents alike.

## Test-driven development

Every behavior change follows **Red → Green → Refactor**:

1. **Red:** write a failing test. Run it and confirm it fails _for the intended reason_.
2. **Green:** write the minimum code to make it pass.
3. **Refactor:** clean up with the tests still green.

Never weaken, skip or delete a test to make it pass.

### Test pyramid

| Layer     | Tool                                       | File pattern                | Use for                                                |
| --------- | ------------------------------------------ | --------------------------- | ------------------------------------------------------ |
| Unit      | Vitest (node)                              | `src/**/foo.test.ts`        | Pure logic: validation, data shaping, URL building     |
| Component | Vitest + jsdom + Testing Library           | `src/**/Foo.svelte.test.ts` | Rendering, accessibility attributes, user interactions |
| E2E       | Playwright against the static build (+axe) | `e2e/*.e2e.ts`              | A few critical journeys, SEO tags, WCAG 2.2 AA scans   |

- Query by **role and label** (`getByRole`, `getByLabelText`), never by CSS class, so markup and Material internals can change without breaking tests.
- Tests are **F.I.R.S.T.**: fast, independent, repeatable, self-validating, timely.
- One concept per test, Arrange-Act-Assert, and names that read as behavior (`it('shows an error when email is missing')`).
- Coverage of `src/lib` must stay at or above 90% (`pnpm test:coverage`). Coverage is a safety net, not the goal.

## Clean Code

Based on Robert C. Martin's _Clean Code_.

- **Names reveal intent.** No abbreviations or type prefixes. Booleans read as questions: `isSubmitting`, `hasErrors`.
- **Functions are small and do one thing** at one level of abstraction. Take two or fewer arguments; pass an object if you need more. No hidden side effects, and keep commands separate from queries.
- **Components have a single responsibility.** A `.svelte` file renders one concept. Logic lives in plain TypeScript modules in `src/lib/`, and components bind it to the UI.
- **Comments explain _why_**, never _what_. No commented-out code.
- **Errors:** return typed results or throw. Avoid passing or returning `null`. Wrap third-party boundaries (network, UI-library quirks) behind small interfaces we own.
- **DRY, KISS, YAGNI.** Leave the code cleaner than you found it (the Boy Scout Rule).

ESLint enforces the mechanical part: `complexity ≤ 8`, `max-depth 3`, `max-params 3`, `max-lines-per-function 40` (warning), `no-nested-ternary`, `eqeqeq`, and no `any`.

## Styling: SCSS + BEM + Material 3

- **Components use `<style lang="scss">`.** Tokens (`$space-4`, `$section-padding`) and mixins (`respond-to(md)`, `visually-hidden`, `focus-ring`) are injected automatically from `src/styles/_index.scss`. Use the Sass module system (`@use`/`@forward`), never `@import`.
- **Our own markup uses BEM:** `.block`, `.block__element`, `.block--modifier`. The block name is the component name in kebab-case (`ContactForm.svelte` → `.contact-form`). Stylelint enforces the pattern.
- **Never restyle Material components.** m3-svelte components don't accept a `class` prop, and their internals aren't ours. Customize Material only through:
  - the generated color roles (`--m3c-*`), via `pnpm theme <brand> <accent>`
  - Material tokens (`--m3-shape-*`, `--m3-elevation-*`)
  - component props
  - layout on our own BEM wrapper elements (for example `gap` on the parent)
- **Type comes only from `@include type(<role>)`.** The roles live in `$type-roles` in `src/styles/_tokens.scss` and use Material 3 names (`display-large`, `headline-large`, `title-large`, `body-large`, `label-large`, …). Stylelint bans `font-*`, `line-height`, `letter-spacing` and `@apply` in components. To change the type, change the role, not the component. The plain roles mirror m3-svelte's values, and `src/styles/typography.test.ts` fails if they drift.
- **Spacing comes only from tokens.** The scale is a 4px grid (`$space-1` = 4px … `$space-16` = 64px). Every band uses `$section-padding`, blocks inside a section are separated by `$section-gap`, cards and panels use `$card-padding`, and grids use `$gutter`. Stylelint rejects raw lengths in `padding`, `margin` and `gap` in components.
- **Material CSS stays plain CSS.** `src/styles/m3.css` uses native CSS `@function`/`@apply`, which must not go through Sass. Don't rename it to `.scss`.
- **`pnpm build` fails if compiled CSS contains raw Sass** (`scripts/verify-css.js`).

## Accessibility

Target WCAG 2.2 AA. Every page has an e2e axe scan in both light and dark mode. Check keyboard-only navigation by hand for interactive changes.

## Git

- Commits are small and atomic, with descriptive messages, and include their tests.
- The pre-commit hook (Husky + lint-staged) formats and lints staged files. Don't bypass it with `--no-verify`.
- Before committing, run `pnpm lint && pnpm check && pnpm test:coverage && pnpm build && pnpm test:e2e`.
