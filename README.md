# Clay Vue 🪔

Chubby, soft & tactile: a **Claymorphism design system** made of CSS.
Buttons that come toward you, sink into the surface when pressed and spring back, all under one light.
At night they're off, and light up with their own color when touched.

> ⚠️ **Work in progress**: currently `0.1.0-dev.*`. Names may still change until `0.1.0`; what did is in the
> [changelog](CHANGELOG.md), what's next in the [roadmap](ROADMAP.md).

- **Works without JavaScript.** Every state, animation and theme is CSS. A 1.7 KB script makes a quick tap play in
  full and a glint follow the pointer; nothing breaks if it never runs.
- **Any framework, or none.** Classes on native HTML, custom elements wrapped around native controls, or Vue components.
- **Readable on any color.** The ink picks itself, on the actual luminance of what's behind it.
- **Accessible by default.** Visible focus, reduced motion, more contrast and forced colors are all taken care of.
- **Yours.** One color changes the whole palette, one word the shape of everything, one angle moves the lamp.

## Quick start

```html
<!doctype html>
<html lang="en" data-clay-theme>
    <head>
        <link rel="stylesheet" href="https://unpkg.com/@byloth/clay-vue@next/dist/clay-vue.css" />
        <script defer src="https://unpkg.com/@byloth/clay-vue@next"></script>
    </head>
    <body>
        <clay-card>
            <clay-button tone="coral">
                <button type="button">Click me!</button>
            </clay-button>
        </clay-card>
    </body>
</html>
```

Leave the `<script>` out and it still looks, hovers, squashes and submits the same.

With a bundler:

```sh
pnpm add @byloth/clay-vue
```

```ts
import "@byloth/clay-vue/style.css";
import "@byloth/clay-vue";
```

## The same thing, three ways

| | Button | Card |
|---|---|---|
| **HTML** | `<button class="clay-button clay-button--coral">` | `<div class="clay-card clay-card--elevation-high">` |
| **Custom elements** | `<clay-button tone="coral"><button>…` | `<clay-card elevation="high">` |
| **Vue** | `<ClayButton tone="coral">` | `<ClayCard elevation="high">` |

- **Tones**: `primary`, `neutral`, `coral`, `sun`, `mint`, `lilac`, `rose`, `success`, `warning`, `danger`, `info`.
  For any other color, set `--clay-button-tone`.
- **Sizes**: `small`, `medium`, `large`. **Elevations**: `sunk`, `none`, `low`, `medium`, `high`.
- **States** are the native ones: `disabled`, `aria-pressed="true"` (a toggle), `aria-busy="true"` (it breathes).

`<clay-button>` never creates nor moves anything: the native `<button>` or `<a>` inside stays yours, so forms, events,
`id`s and your framework's rendering keep working as usual.

Is `<clay-button>` already taken by another library? Pick your own prefix:

```ts
import { defineClay } from "@byloth/clay-vue/elements";

defineClay({ prefix: "acme" }); // <acme-button>, <acme-card>
```

### Vue

Vue 3.5+ is an *optional* peer dependency: only this entry needs it.

```vue
<script setup lang="ts">
    import { ref } from "vue";
    import { ClayButton, ClayCard, ClayInput } from "@byloth/clay-vue/vue";

    const email = ref("");
</script>

<template>
    <ClayCard>
        <ClayInput v-model="email" label="Email" type="email" hint="We never share it." />
        <ClayButton type="submit">Subscribe</ClayButton>
    </ClayCard>
</template>
```

`ClayButton` also takes `href`, `as` (a `RouterLink`), `loading`, `block` and `v-model:pressed`.
`ClayInput` and `ClayTextarea` take `label`, `labelHidden`, `hint`, `error`, `size`; other attributes reach the control.

## Theming

```css
:root
{
    --clay-color-primary: hotpink; /* The whole palette follows. */
    --clay-light-angle: 120deg;    /* So do all the shadows. */
}
```

| Token | What it does |
|---|---|
| `--clay-color-primary` | The color everything else is derived from |
| `--clay-light-angle` | Where the lamp is: `90deg` is right above, counter-clockwise |
| `--clay-shape-corner`, `-button`, `-field`, `-card` | Curve and radii |
| `--clay-spring-press`, `--clay-spring-release` | How it goes down and comes back up |
| `--clay-button-tone`, `-ink`, `-ring`, `-roundness`, `-spacing-x`, `-spacing-y`, `-growth`, `-travel` | The button |
| `--clay-card-tone`, `-ink`, `-bleed`, `-roundness`, `-spacing-x`, `-spacing-y`, `-blur`, `-opacity` | The card |
| `--clay-field-tone`, `-ink`, `-ring`, `-edge`, `-floor`, `-roundness`, `-spacing-x`, `-spacing-y`, `-growth` | The fields |

Component tokens can be set on any wrapper. Whatever starts with `--_clay-` is private and may change at any time.

### Day and night

They follow the system. `data-clay-theme` changes that, on `<html>` or on any section:

```html
<html data-clay-theme="dark">              <!-- Always night. -->
<section data-clay-theme="light">          <!-- A bit of day in it. -->
<section data-clay-theme style="--clay-color-primary: teal"> <!-- Same time, another primary. -->
```

It also paints the ground, the text and the font of the element it's on. Without it, the library styles nothing but its
own components.

### Sass

The same stylesheet, configured at build time. Use it *instead of* `style.css`:

```scss
@use "@byloth/clay-vue/scss" with ($clay-shape: "pillow", $clay-color-primary: hotpink);
```

The shapes are `capsule`, `pill`, `soft-pill` (the default) and `pillow`; `$clay-shape` also takes a map of your own.
Out of Vite, with the Sass CLI, write `pkg:@byloth/clay-vue/scss` and pass `--pkg-importer=node`.

`@byloth/clay-vue/scss/mixins` has what the components are made of, to build something else with the same clay:
see [how it's made](docs/DESIGN.md).

### Your CSS, resets and Tailwind

Everything lives in the `clay` cascade layer, so any **unlayered** CSS of yours wins, with no `!important`.
Mind that this includes resets: an unlayered `button { padding: 0 }` wins too. Give them a layer, before any import:

```css
@layer reset, theme, base, clay, components, utilities;

@import "modern-normalize" layer(reset);
@import "tailwindcss";
@import "@byloth/clay-vue/style.css";
```

### Font

It's designed around [Baloo 2](https://fonts.google.com/specimen/Baloo+2), which **isn't loaded for you**:

```html
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@400..800&display=swap" rel="stylesheet" />
```

## Browser support

| | Chrome / Edge | Safari | Firefox |
|---|---|---|---|
| Everything, squircles included | 139 | 27.3 | – |
| Everything, with round corners | 122 | 18 | 128 |

Below that there's no clay: there are no fallbacks, by choice. The versions come from compatibility data; the automated
tests run in Chromium only, for now.

## Development

```sh
pnpm install
pnpm dev        # Storybook on :6006
pnpm test       # Builds the library, then tests it: also in a browser, if there's one
pnpm lint
pnpm typecheck
```

[Contributing](CONTRIBUTING.md) · [How it's made](docs/DESIGN.md) · [Decisions](docs/DECISIONS.md) ·
[Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md) · [Apache 2.0](LICENSE)
