# How it's made

What the clay is, and how to make more of it. For *why* it's this way and not another, see [DECISIONS.md](DECISIONS.md).

## The idea

Objects made of clay, on a table made of clay, under one lamp. They're chubby, opaque and a bit translucent at the
edges. You press them and they sink; let them go and they spring back.

Five rules follow, and they settle most of the questions a new component raises:

1. **One lamp.** Every shadow, highlight and gradient is a function of `--clay-light-angle`. No vertical offset is ever
   written by hand.
2. **Raised or sunk.** What you act on is raised, what you fill in is sunk. Pressing turns the first into the second.
3. **Day reflects, night emits.** By day an object gives the light of the lamp back. At night it's off, and it lights up
   with its own color when touched. Grays never emit.
4. **The object moves, its box doesn't.** Layout and hit area are the same in every state.
5. **Glass is for surfaces only.** Controls are opaque.

## From a tone to an object

```
--clay-<component>-tone ─┐
--clay-theme-night ──────┼─► clay-paint ─► fill, ink, gloss, shade, cast, wall, ridge, glow, ring
--_clay-state-* ─────────┘                          │
--clay-light-angle ─────────► clay-light ───────────┴─► clay-body, clay-sheen
```

- **Inputs** are numbers and lengths registered with `@property` (`_properties.scss`). States *only* move these, and
  only these are transitioned: a spring can overshoot a length without ever distorting a shadow.
- **Derived values** are computed on the component, never in `:root`: a composite token is substituted where it's
  declared, so overriding what it's made of on a wrapper would do nothing.
- Both are `inherits: false`. Pseudo-elements ask for the ones they draw with, through `clay-part`. It keeps a card's
  state from leaking into the button inside it.

| Input | What it does |
|---|---|
| `state-grow-x`, `state-grow-y` | How much the body outgrows its box, per side |
| `state-lift`, `state-depth` | How far it is from the surface, and how far its shadows go |
| `state-press`, `state-sink` | How much it looks like a hole, and how far the top edge has gone down |
| `state-glow` | How awake it is: a wake by day, its own light at night |
| `state-ring` | Width of the focus ring |
| `pointer-x`, `pointer-y`, `pointer-presence` | Where the glint is; only the script writes them |

## The press

The mouth of the hole is the footprint of the button at rest. Nothing grows out of it and the box stays still: only the
top edge travels down, and uncovers a wall. The clay it displaced makes a soft ridge around it. Inside, the light is
upside down: the side toward the lamp is the one in the shade.

Going down and coming up are two springs, `linear()` curves computed by `spring($damping, $frequency)`. A spring at rest
never starts by going the wrong way, unlike a "back" Bézier. Widths lag 45 ms behind heights: that's what jelly does.

## Color

The palette is the primary turned around the wheel, with floors so that a "danger" looks like one even if the primary is
gray. Neutrals borrow its hue.

**The ink** is chosen on relative luminance, which is what WCAG contrast is made of. OKLCH lightness isn't: the same `L`
gives different ratios depending on the hue. White on dark fills; on the others the fill itself, scaled down until it
reads. The fill is never altered: your color stays your color.

**Derived colors are written in OKLab**, with `tint()`. In OKLCH a pale color has no hue: under a chroma of 0.02
Chromium computes it as `none`, which counts as 0, which is red. The ink on a very light blue would come out brown, its
shade pink.

What's guaranteed, and tested on real pixels with gloss and shade included:

- 4.5:1 for every named tone, day and night, at rest and pressed.
- 3:1 for focus rings and field outlines, on every surface.

For arbitrary colors, a sweep of 1,728 combinations (216 colors in 8 states) finds 96% of them above 4.5:1 *in their
worst pixel*. The rest are mid-luminance colors, where gloss and shade get in the way: the lowest is 4.2:1.

## Making a component

```scss
@use "../layers";
@use "../mixins";

@layer clay.components
{
    .clay-thing
    {
        --_clay-growth: calc(0.14em * var(--clay-prefers-motion));
        --_clay-travel: calc(0.2em * var(--clay-prefers-motion));

        @include mixins.clay-light;
        @include mixins.clay-paint(var(--clay-thing-tone, var(--clay-color-primary)));
        @include mixins.clay-motion;
        @include mixins.clay-focus-ring;

        color: var(--_clay-ink);
        isolation: isolate;
        position: relative;

        &::before { @include mixins.clay-layer; @include mixins.clay-body; }
        &::after { @include mixins.clay-layer; @include mixins.clay-sheen; }

        &:focus-visible { @include mixins.clay-awake; --_clay-state-ring: max(0.15em, 2px); }
        &:active { @include mixins.clay-pressed; }
    }
}
```

It then needs no dark mode, no reduced motion and no contrast check of its own. What's left is `forced-colors`, where
system colors replace everything and a real border must draw the shape.

Outside this repository it's the same, through `@use "@byloth/clay-vue/scss/mixins"`.

## Performance

60 buttons all animating at once, software rendering, no GPU: about 41 ms per frame. That's 0.7 ms for a button, and
usually one at a time is moving. It's a quarter more than the version before this one (33 ms); the original button,
which only scaled, fits in a 60 Hz frame. The price is style recalculation, not painting: every frame recomputes the
derived colors. If it ever matters, that's where to look first.
