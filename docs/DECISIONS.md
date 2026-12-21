# Decisions

What was chosen, why, and what it costs. To change one of these, add a new entry that says so instead of rewriting it.

"Author" are choices made by the author of the project. "Proposed" were made during the 2026-12 rework and are waiting
for the author's confirmation: each says how to undo it.

## Look

**1. One global light.** *Author.* All the shadows come from one angle. Costs some trigonometry in every rule; gives the
coherence that makes a page look like a place.

**2. Night emits.** *Author.* Objects are off at rest and light up with their own color when touched. The primary action
is therefore less prominent at night than by day.

**3. `soft-pill` by default.** *Author.* A superellipse slightly squarer than a pill. Where `corner-shape` doesn't exist
the same radii draw round corners.

**4. No tilt, no dents, no vibration.** *Author.* Rotating toward the pointer looked like a rigid card, and a
thumbprint can't be faked with gradients. The squash is always the same, wherever the press lands. Real haptics would be
welcome, once the web has them.

**5. A press is an imprint.** *Proposed.* The hole is exactly the footprint at rest and only the top edge goes down.
Before, the hole was wider and lower than the button, still lit like a dome, and the easing started by going up. Undo:
`clay-pressed` in `_mixins.scss`.

**6. Yellows darken toward amber.** *Proposed.* At night `sun` and `warning` rotate their hue as they dim; darkened as
they are, they turn olive. Undo: the `h - 40 * …` term in `clay-paint`.

**7. Fields have a thin outline.** *Proposed.* A soft shadow alone doesn't reach the 3:1 that WCAG 1.4.11 asks to tell
where a field is. It's the least "clay" detail there is. Undo: `--clay-field-edge: transparent`, losing the guarantee.

**8. Hover grows less.** *Proposed.* 0.14em per side, whatever the width. The original scaled by 10%, which on a wide button
is a lot more. Undo: `--clay-button-growth`.

## Architecture

**9. No fallbacks for older browsers.** *Author.* The floor is Chrome 122, Safari 18, Firefox 128. Progressive features
above it (`corner-shape`) must degrade on their own.

**10. Cascade layers.** *Author.* Consumers win without `!important`, and so do their unlayered resets. The README says
how to order them.

**11. Style lives in SCSS files, not in the components.** *Proposed.* The same rules dress plain HTML, custom elements
and Vue; the `./scss` entry gives the *whole* stylesheet, configured; and importing a Vue component on the server
doesn't involve CSS. The cost is that a component is no longer a single file.

**12. Custom elements wrap real HTML.** *Author, 2026-12.* They never create nor move a child. Vue compiled to custom
elements rendered an empty button when the script ran before the markup, duplicated `id`s and ARIA, and crashed under
frameworks that render the content again. The cost is one more tag to write; in exchange, it works with no JavaScript.

**13. `clay-` stays, and is configurable.** *Author, 2026-12.* `claymorph-ui` also registers `<clay-button>` and
`<clay-card>`. Whoever uses both can register ours under another prefix.

**14. `data-clay-theme` is the only theme switch.** *Proposed.* It works on `<html>`, so a script in the `<head>` can set
it before the first paint (with `<body>` the page flashed), and on any section. Themes are one number from 0 to 1, and
everything else follows.

**15. One set of listeners per page.** *Proposed.* The scripts listen on the document instead of on each button. They
work for elements added later, by anybody, and don't put any state in the components.

**16. Private tokens start with `--_clay-`.** *Proposed.* States and pointer included: they looked public, but moving them
from outside did nothing useful.

## Packaging

**17. Vue is an optional peer dependency.** *Proposed; it reverses an earlier choice of the author.* Without declaring
it, a package manager can't tell that a project has an incompatible version, or two of them. Being optional, those who
don't use Vue aren't asked for anything. Undo: remove `peerDependencies`.

**18. Types are declarations.** *Proposed; it reverses an earlier choice of the author.* Shipping the sources as types
means that consumers check *our* code with *their* compiler options, and errors show up in projects that did nothing
wrong. Undo: point `types` to `src/`, and ship it.

**19. ES modules only**, plus one file for `<script>`. *Proposed.* Every supported Node version can `require()` them.

**20. `@vueuse/core` isn't a dependency.** *Proposed.* Three listeners didn't justify it.
