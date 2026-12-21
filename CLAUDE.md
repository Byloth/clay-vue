# CLAUDE.md

Guidance for working on **`@byloth/clay-vue`**, a Claymorphism design system: CSS first, for plain HTML, custom elements
and Vue. It's also a place to learn modern CSS: prefer expressive, cutting-edge CSS over conservative code.

> **Working language:** code, comments, commits and documentation are in **English**. Conversation with the author is in
> Italian.

## Where to read what

| | |
|---|---|
| `README.md` | What users see: API, tokens, browsers |
| `docs/DESIGN.md` | How the look works, and how to make a component. **Read it before touching any style** |
| `docs/DECISIONS.md` | What was chosen and why. Don't undo an *Author* entry without asking |
| `ROADMAP.md` | What's next, and what isn't planned |
| `CHANGELOG.md` | Every change users can notice, under *Unreleased* |

Updating them is part of every relevant change, never a chore for later. This file only holds what the code can't say.

## Principles

1. **Works without JavaScript.** Looks, states, themes and forms. Scripts only add something nice: ask "is it still
   right if this never runs?"
2. **Accessibility leads.** Native elements, visible focus, 4.5:1 text and 3:1 outlines, `prefers-reduced-motion`,
   `prefers-contrast`, `forced-colors`, `prefers-reduced-transparency`.
3. **Framework-agnostic.** The HTML and its classes are the contract; elements and components only write it.
4. **No outer margins, and no box that moves.** States never change layout or hit area.
5. **Cascade layers.** Unlayered consumer CSS always wins.
6. **Nothing outside the components** is styled, unless `data-clay-theme` asks for it.

## Commands

```sh
pnpm dev          # Storybook on :6006
pnpm build        # build:core + build:storybook
pnpm build:core   # dist/: build:css (Sass), build:js (Vite, twice), build:types (vue-tsc)
pnpm test         # build:core + Vitest
pnpm lint
pnpm typecheck
```

- pnpm only, at the version in `package.json`.
- The tests in `tests/browser/` need Chrome, or `CLAY_CHROMIUM` with the path of a Chromium. Without a browser they're
  skipped locally and fail in CI. They run on `dist/`: build before running `vitest` alone.
- A pre-commit hook runs lint and typecheck.

## Structure

```
src/
  index.ts                  # Package root: registers the elements, starts the enhancements
  elements.ts               # ./elements: the classes and `defineClay({ prefix })`, no side effects
  vue.ts                    # ./vue
  types.ts                  # Size, Tone, Elevation, InputType
  enhancements/             # Document-wide listeners: press, pointer. No framework in here
  composables/              # Vue glue: useEnhancements, useField
  components/               # ClayButton, ClayCard, inputs/, core/ (internal). No <style>
  templates/                # Recipes shown in Storybook, never exported
  assets/scss/
    _layers.scss            # The order of the layers: `@use` it first in every file that emits CSS
    _properties.scss        # @property: every private input and derived value
    _variables.scss         # What consumers configure: $color-primary, $shape, $spring-*, …
    _functions.scss         # spring, by-theme, along-light, fade, raised, sunk
    _theme.scss             # Palette, tokens, day and night
    _mixins.scss            # ./scss/mixins: clay-light, clay-paint, clay-body, clay-pressed, …
    _index.scss             # ./scss: the variables as `$clay-*`, plus main.scss
    main.scss               # Everything, in order
    components/             # One file per component
tests/
  packaging.test.ts         # What's in the package, Sass configuration included
  browser/                  # look (contrast, themes, preferences), press, components (Vue), elements
```

## CSS rules

- **Bleeding edge, no fallbacks.** The floor is Chrome 122, Safari 18, Firefox 128. Anything newer must degrade by
  itself.
- **Layers**: `clay.theme` (tokens), `clay.base`, `clay.components`, `clay.templates`. They encode who composes whom.
- **Tokens**: `--clay-[component?]-[category]-[role?]`, one word per segment where possible. Private ones are
  `--_clay-*`.
- **Plain values go in `:root`; aliases don't.** A token that defaults to another one is a fallback where it's used:
  `var(--clay-button-tone, var(--clay-color-primary))`. Declared in `:root` it would be resolved there, and overriding
  the other one on a wrapper wouldn't reach the component.
- **States move inputs, never outputs.** Only `--_clay-state-*` change, and only they are transitioned.
- **No hardcoded vertical offsets**: `along-light()`. No branches on the theme: `by-theme()`.
- **Alpha goes through `fade()`.** It avoids a bug of LightningCSS that drops whole declarations. If something looks
  right in `dist/` but not in Storybook, suspect the minifier.
- **Derived colors go through `tint()`**, never `oklch(from …)`: in there pale colors lose their hue and turn pink.
- Everything is in `em`. Hex colors are uppercase. Classes are `.clay-block__element--modifier`.
- Hover states go in `@media (hover: hover)`, or they stick after a tap.

## Script rules

- Imports in `src/` are **relative**: declarations are emitted as they are, and `@/` doesn't exist for consumers. `@/`
  is fine in `.storybook/` and in the styles of `templates/`.
- Everything must be importable on a server: no DOM at the top level.
- Timing isn't duplicated in JavaScript: ask the browser for the running animations.
- Runtime dependencies: none.

## Code style

- Allman braces; 4 spaces, 2 in `*.config.*`, JSON and YAML; 120 columns; double quotes; semicolons.
- `import type` for types. Private identifiers start with `_`, template refs with `$`.
- Vue: `<script lang="ts" setup>`, type-based `defineProps` with a comment for each non-obvious prop: Storybook shows
  it.
- Comments say why, not what. Continuation lines are indented by one more space.
- Commits: `feat:`, `fix:`, `upd:`, `add:`, `chore:`, short.

## Stories

One `*.stories.ts` per component, next to it: a local `StoryArgs`, described `argTypes`, `render` with a template.
Storybook has no implicit event spies: bind them (`@click="args.onClick"`) to a `fn()` in `args`, under the `Events`
category. Storybook uses `vite.config.ts` without its library part, see `viteFinal`.

## Releases

A GitHub release publishes on npm (trusted publishing, no token) and on GitHub Packages. Its tag must match the version
in `package.json`; a prerelease goes to the `next` tag. The site is deployed on every push to `master`.
