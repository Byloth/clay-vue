# Review, December 2026

A full review of the project: the author's original work, what was added on top of it, the design canvas and the plans.
Eight areas were examined separately (CSS, visual craft, interaction, accessibility, packaging, documentation, glass,
platform and positioning) and the most serious findings were reproduced before being fixed.

## Verdict

**The idea is good, and it's rare.** Physically consistent light in pure CSS, a night where objects emit light, a look
that survives without JavaScript: none of the similar libraries examined claims this combination.
**The execution was not at the same level.** Two things in particular:

- What the project was proudest of didn't hold. "Works without JavaScript" was false for the custom elements, which were
  the main entry of the package; "always readable" was false for 8% of the colors.
- Every state was tested by looking at it, still. What was wrong was in between: easings that start backwards, labels
  that vanish halfway, buttons that stay pressed.

What was worth keeping has been kept: the layers, the `em`-based sizing, the springy squash by a fixed amount, the
tinted inner edge of the card, the sharp corner under the resize grip, the ink that picks itself, the night.

## What was wrong

"Origin" is *original* for what was already on `master`, *branch* for what the previous rework introduced.

| Finding | Origin | Now |
|---|---|---|
| The example in the README rendered an empty button, with its label outside | original | Fixed, and the README is a test |
| Custom elements crashed when React or others re-rendered their content | original | Fixed: they never touch it |
| 26.5 KB of JavaScript, Vue included, for two elements | original | 1.7 KB |
| A button stayed pressed forever if `Enter` moved the focus | branch | Fixed, tested |
| Disabled buttons let clicks through to what's behind | branch | Fixed, tested |
| Clicks in the first 3px of a large button were lost | both | Fixed, tested |
| Hovering the bottom edge flickered | branch | Fixed, tested |
| Buttons submitted the form around them by default | original | `type="button"` |
| Six quick taps showed one squash | both | One each, tested |
| A press went *up* for a tenth of a second first | both | Springs |
| The hole of a pressed button was larger than the button | branch | Redrawn |
| Labels disappeared for 100 ms when lighting up at night | branch | The ink flips with the fill |
| 8% of the colors under 4.5:1, by design of the guard | branch | 0 named tones; 4% of arbitrary ones, never under 4.1:1 |
| Night labels washed out by the gloss, down to 3.4:1 | branch | Gloss depends on luminance |
| Forcing night made the text of cards unreadable (1.07:1) | branch | Fixed, tested |
| Fields: no label, no error, invisible in forced colors | original | Rewritten |
| Focus ring under 3:1 by day, on its shadow side | branch | A gap and a darker ring, tested |
| Importing one button restyled the whole page | original | Opt-in |
| The documented Sass import failed, or ignored its configuration | original | Fixed, tested |
| `import "@byloth/clay-vue"` failed type checking | original | Declarations |
| Tests were green with all of the above | original | 67 tests, 51 of them in a browser |
| Pull requests from forks had no checks at all | original | Added |
| 17 false statements in `CLAUDE.md`, some about the code it sits next to | both | Rewritten, a third of its length |

One more was found while verifying the rework: LightningCSS, which Vite uses to minify, breaks a valid color syntax and
drops all the shadows of cards and fields. It's worked around in `fade()`, and a test compares the look before and after.

Two more came out while redrawing the canvas with the real library, both introduced by the rework itself: pale colors
turned pink, and the text of cards brown; and with `prefers-contrast: more` buttons lost their outline. Both are fixed and
tested. No test had caught them: looking at the result did.

## Still open

- **Performance got worse, not better**: about 25% more time per frame than before, when animating. See
  [DESIGN.md](DESIGN.md#performance).
- **4% of arbitrary colors** can go slightly under 4.5:1 in their worst pixel: 4.2:1 at worst.
- **The canvas goes further than the library**: choice controls, range, progress and glass aren't in here yet.
- The findings about the glass engine are in the [roadmap](../ROADMAP.md): it's an experiment, and stays out of `0.1`.

## Not verified

Real Safari and Firefox, phones, GPUs, screen readers, right-to-left. All that was tested ran in Chromium on Linux, with
software rendering. The look was judged on screenshots and filmstrips, not by hand.
