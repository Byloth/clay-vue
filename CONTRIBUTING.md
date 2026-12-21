# Contributing

Thank you! Before writing a new component, please open an issue or comment on an existing one: it saves you from doing
work that doesn't fit, or that someone else is already doing. The [roadmap](ROADMAP.md) says what's wanted.

## Setup

Node 24 and pnpm (the right version is picked from `package.json`).

```sh
pnpm install
pnpm dev
```

`pnpm test` also needs a Chrome or Chromium. If yours isn't found, point `CLAY_CHROMIUM` to it; without any, the tests
that need one are skipped locally, never in CI.

## What every component must do

1. **Work without JavaScript**, both in looks and in behavior. A script can only add something nice.
2. **Be a native element**, or wrap one. No `<div role="button">`.
3. **Be usable by everybody**: visible focus, 4.5:1 text, 3:1 outlines, reduced motion, forced colors, a name for
   assistive technologies.
4. **Never move or resize its box** when its state changes, and have no `margin`.
5. **Get its look from the mixins**, not from hand-written shadows: see [how it's made](docs/DESIGN.md).

## Where things go

| What | Where |
|---|---|
| Style | `src/assets/scss/components/_name.scss`, then `@use` it in `main.scss` |
| Vue component and its story | `src/components/ClayName.vue`, `ClayName.stories.ts` |
| Custom element, if it adds something to plain HTML | `src/elements.ts` |
| Script enhancements | `src/enhancements/` |
| Tests | `tests/browser/` |

The code style is enforced by ESLint; a hook runs it, together with the type check, before each commit.
Commit messages start with `feat:`, `fix:`, `upd:`, `add:` or `chore:`. Everything in the repository is in English.
