# TODO

Planned work for `@byloth/clay-vue`. Principles behind these items are documented
in `CLAUDE.md` (see *Core design principles*). Check items off as they land.

## 🔴 Fix first — close before starting new work

Existing bugs that already violate the initial requirements. Clear these before
adding new components or features.

- [ ] **Inputs have no accessible label** — `ClayInput`/`ClayTextarea` require an
      `id` but no `<label for>` exists; `LoginForm` relies on `placeholder` only,
      which is not an accessible label. Provide proper label association.
      (Principle 2.)

## Accessibility

- [x] **Adaptive text color** — done with a threshold on the OKLCH `L` channel
      via relative color syntax (`clay-paint` mixin): the ink flips between
      white and a dark tint of the fill at `--clay-contrast-threshold`, and
      `--clay-contrast-guard` moves fills out of the band where neither ink
      reaches 4.5:1. `--clay-button-color-text` still overrides it.
- [ ] **Reduced motion** — done for `ClayButton` (`--clay-prefers-motion`
      zeroes growth, lift, the press bias and label scale; the spring becomes
      `ease-out`). Extend to every component as it is migrated.
- [ ] **High contrast** — done for `ClayButton` (`--clay-prefers-contrast`
      adds a real outline and pure ink; `forced-colors` renders with system
      colors). Extend to every component as it is migrated.
- [ ] Audit focus-visible affordances on every interactive component (the button
      already uses an animated complementary focus shadow — make it the pattern).
- [ ] Verify ARIA semantics / roles where components wrap non-semantic markup.
- [ ] Keep the Storybook a11y addon (`@storybook/addon-a11y`) green for each story.

## Clay system migration

The new foundations (one light, theme operators, derived palette, auto ink,
shape presets, animated inputs) landed with `ClayButton`. Still to do:

- [ ] Migrate `ClayCard` to the new recipe (theme tokens, `clay-light`,
      `--clay-shape-card`, depth) and drop its dark-mode block.
- [ ] Migrate `ClayInput` / `ClayTextarea` to sunk wells
      (`--clay-color-well`, `--clay-shape-field`, focus that lights up at
      night).
- [ ] Once nothing reads them, remove the legacy `--clay-color-light` /
      `--clay-color-dark` tokens and the `clay-shadow-puff` /
      `clay-shadow-elevation` mixins.
- [ ] `ClayButton` variants: a neutral tone (a `clay-paint` with `$lamp: 0`)
      and the semantic ones (`success`, `warning`, `danger`).
- [ ] New components from the design canvas: checkbox, radio, switch, range,
      progress, segmented control, badge.
- [ ] Shape presets at runtime: optionally emit the four presets as
      attribute-scoped blocks (e.g. `[data-clay-shape="pill"]`), not only
      through `$shape` at compile time.
- [ ] Glass surfaces: solid → frosted (CSS) → liquid (Chromium + JS, rim-only
      refraction), always solid under reduced transparency / more contrast.
- [ ] Browser check of the pointer enhancements (`usePress`, `usePointer`) once
      browser-based tests are available.

## Progressive enhancement / SSR

- [ ] Audit every component to confirm it is fully functional and correct with
      **JavaScript disabled** (CSS-only baseline; JS strictly an enhancement).
- [ ] Validate SSR / pre-rendering: components render correctly server-side and
      animations/behaviors survive without a hydrated runtime.

## CSS architecture

- [x] **Scaling on wide components** — solved by growing the body by a fixed
      amount instead of scaling the box: it lives on `::before` / `::after`
      and states drive a negative `inset` (`--clay-state-grow-x` / `-y`), so
      any width squashes by the same `--clay-button-growth`.
- [x] **Composite tokens vs scoped overrides** — settled: plain values stay in
      `:root`; tokens that alias another token are fallbacks at the point of
      use; derived values are computed on the component element by the
      mixins (see *CSS custom properties* in `CLAUDE.md`).
- [ ] **Composite components** (e.g. a Bootstrap-like *input group* composing
      inputs and buttons): restyle the inner components primarily via their
      `--clay-*` tokens set on the wrapper (custom properties inherit — no
      cascade fight needed). Only if structural contextual rules become
      necessary, introduce a `clay.composites` layer between `clay.components`
      and `clay.templates`. Composition depth — not component family — drives
      the layer order.

- [x] Introduce **CSS cascade layers** (`@layer`) and migrate existing components
      (`ClayButton`, `ClayCard`, `ClayInput`, `ClayTextarea`, `main.scss`) into a
      coherent layer order so consumers can override predictably — done with
      `clay.theme, clay.base, clay.components` (see *CSS cascade layers* in
      `CLAUDE.md`).
- [ ] Confirm all components keep `margin: 0` (no imposed outer margins).

## Framework-agnostic distribution

- [x] Add a **custom-elements build** so the library can be consumed as native
      web components without requiring Vue — done, and it IS the package root:
      `src/index.ts` registers `<clay-button>`/`<clay-card>` via
      `defineCustomElement(…, { shadowRoot: false })` (light DOM, same global
      stylesheet); ES + UMD + IIFE outputs, the latter wired to
      `unpkg`/`jsdelivr`.
- [ ] **Framework adapters** as subpath exports, when/if needed: `./react`,
      `./angular`, `./svelte`, … (the root stays framework-agnostic; `./vue`
      is the first adapter).
- [ ] Ensure components are authored to compile cleanly to custom elements
      (self-contained styles, no app-level provider dependencies).
- [ ] **Custom elements without JS** — the CE channel needs JavaScript to
      upgrade the tags, so Principle 1 doesn't hold there yet: investigate
      SSR / declarative shadow DOM or a documented no-JS fallback.

## Public API / components

- [ ] Promote the remaining drafts to the stable public API once ready:
      `ClayInput`, `ClayTextarea` (export from `src/vue.ts` **and** register
      in `src/index.ts`). `ClayCard` was promoted alongside `ClayButton`.
- [ ] Decide whether `templates/` (e.g. `LoginForm`) become public recipes or
      remain Storybook-only demos.
- [ ] **Theme forcing** — the old `useTheme()` composable (`src/utils.ts`) was
      removed with the Storybook 10 upgrade, so the `body[light]/[dark]` CSS
      hooks currently have no JS driver. Decide whether to ship a replacement
      composable (candidate: `useColorMode` from `@vueuse/core`, already a
      dependency — reactive system-pref tracking, `localStorage` persistence,
      SSR-safe) or leave setting the attributes to the consumer.

## Tooling / cleanup

- [x] Wire up the **test runner** — done for the current scope: `pnpm test`
      runs the packaging suite (`tests/packaging.test.ts` + `publint`) in plain
      Node, wired into CI before the Pages deploy.
- [ ] **Browser-based tests** — deferred until a browser-capable environment is
      available (dev happens in WSL without UI): stories-as-tests + a11y via
      `@storybook/addon-vitest` (Vitest browser mode + Playwright), a `play`
      function covering ClayButton's press-timer, and visual regression
      (`@chromatic-com/storybook` is already installed).
- [ ] Remove `create-vue` scaffold leftovers: `index.html` + its missing
      `/src/main.ts` reference, and the unused cypress/playwright/nightwatch
      entries in `tsconfig/node.json`.
- [ ] Fix the minor inconsistency in `ClayTextarea.vue`: its `--small`/`--large`
      modifiers are declared as top-level selectors instead of nested under
      `.clay-textarea` like the other components.
