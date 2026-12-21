# Roadmap

Two goals: publish a library others want to use, and build the author's website with it. `0.1.0` is the step in between:
**the smallest set that builds a real form, with names we intend to keep.**

## Before `0.1.0`

- [ ] `Check`, `Radio` and `Switch`: drawn in the design canvas, with their CSS ready (`clay-kit.scss`, made with the
      mixins of this library). `Switch` gets the native `switch` attribute too, which gives real haptics on iOS.
      ⚠️ Pull requests [#8](https://github.com/Byloth/clay-vue/pull/8) and
      [#19](https://github.com/Byloth/clay-vue/pull/19) cover a switch and a toggle: answer them first.
- [ ] Answer the open pull requests. There are 14, written for the previous architecture: each author deserves to know
      whether to update it, wait or drop it.
- [ ] Look at it in real Safari and Firefox, on a real phone, on a real GPU. Nothing here was.
- [ ] Confirm or undo the *proposed* entries in [DECISIONS.md](docs/DECISIONS.md).
- [ ] Documentation pages in Storybook: getting started, tokens, light and themes, shapes.
- [ ] Release: check the trusted publisher on npmjs.com (the only automated release failed), bump the version, tag.

### What `0.1.0` guarantees

Works and looks complete without JavaScript · 4.5:1 text on every named tone · focus always visible · reduced motion,
more contrast and forced colors honored · the stated browsers · unlayered CSS wins · nothing is styled outside the
components · states never shift the layout. Each is, or becomes, a test.

It doesn't promise pixel stability, private tokens, glass, right-to-left (not verified) or adapters for other
frameworks.

## `0.2` and on: what the website needs

| What | Why | Notes |
|---|---|---|
| Link, badge, prose | Every page is text | |
| Navigation bar, on frosted glass | First glass | Solid with reduced transparency; readable on anything |
| Theme switch, "lights out" | The signature moment | Night spreads from the button, with a view transition |
| Accordion, dialog, tooltip, menu | Projects, contacts | On native `<details>`, `<dialog>` and popovers: never write focus management by hand |
| Segmented control, range, progress | Drawn in the canvas | CSS ready |
| Select | Forms | Customizable `<select>`; Firefox shows a native one |
| Nuxt recipe | Likely stack | No flash, no mismatch |

`1.0.0` is when the website is live on it, and two minors have passed without a breaking change to the tokens.

## Tooling

- [ ] Visual regression: baselines only from a pinned container, or they'll differ on every machine.
- [ ] A test in CI that installs the package in an empty project, and checks types and Sass. Done by hand for now.
- [ ] Stylelint: CSS is the heart of the project and the only part nothing lints.
- [ ] Custom elements manifest, for completion in editors.
- [ ] One release workflow instead of two, so both registries get the same file.

## Experiments

- **Liquid glass.** The canvas has two engines, for Chromium only. *Strips* filters the rim alone, but redraws its
  images whenever the size changes: seconds, on a large surface. *One lens* resizes in tens of milliseconds, but paints
  10–40% slower in software. The playground has a "Race them" button: which one stays depends on what it says on a real
  GPU.
  Both follow the optics of [this article](https://kube.io/blog/liquid-glass-css-svg/), but for one thing: the `scale` of
  a displacement map moves pixels by half of it at most, not by all of it (measured: 20 px with a scale of 40). Two ideas
  from there are missing: a *lip* profile, convex outside and concave inside, which suits the thumb of a switch; and
  animating `scale`, which makes glass appear without drawing anything again.
- **Sundial**: scrolling, or the time of the day, moves the lamp and all the shadows with it.
- **The slab feels it**: pressing a button also lowers the card it's on.
- **Handmade**: `random()` makes every piece slightly different.
- **Plop**: an opt-in sound, 421 bytes of Web Audio.
- **Web Haptics**: a CSS syntax is being discussed. Declarative haptics on `:active` would fit perfectly.

## Not planned

Adapters for React, Angular or Svelte: plain HTML and custom elements already work there. Vibration. Tilting things.
