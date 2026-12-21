# Changelog

Until `1.0`, a minor version may break things: how to migrate is written here. The format is the one of
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## Unreleased

### Added

- `ClayInput` and `ClayTextarea`, with `label`, `hint`, `error` and slots beside the control. Also as plain HTML.
- `tone` on the button, eleven of them. `block`, `loading`, `pressed` (a toggle), `href` and `as`.
- `elevation` on the card, down to `sunk`; `tag`.
- `data-clay-theme` on any element: it forces day or night, or opens a scope with a primary of its own.
- Configurable shapes, springs and lamp. `./scss/mixins`, to build your own components with the same clay.
- `./elements`, to register the custom elements with another prefix.
- Support for `prefers-contrast`, `forced-colors` and `prefers-reduced-transparency`.
- Tests in a real browser.

### Changed

- **Custom elements wrap a native control** instead of rendering one, and they no longer contain Vue: from 26.5 to
  1.7 KB, compressed.

  ```diff
  - <clay-button large>Save</clay-button>
  + <clay-button size="large"><button type="submit">Save</button></clay-button>
  ```

- `ClayButton`: `small` and `large` are now `size="small"` and `size="large"`. The default `type` is `button`, so it no
  longer submits the form around it unless told to.
- `ClayCard`: `--clay-card-color-background` is `--clay-card-tone`.
- `--clay-button-color-background` is `--clay-button-tone`, `--clay-button-color-text` is `--clay-button-ink`.
- `--clay-ease-*` tokens are replaced by `--clay-spring-press` and `--clay-spring-release`.
- **Nothing outside the components is styled anymore.** For the old page background, text and font, put
  `data-clay-theme` on `<html>`. It also replaces the `light` and `dark` attributes on `<body>`.
- `vue` is an optional peer dependency; `@vueuse/core` isn't needed anymore.
- The package has ES modules and one file for `<script>` tags: no more UMD nor CommonJS (Node 20.19+ can `require()`
  ES modules). Types are proper declarations.

### Removed

- `--clay-color-light`, `--clay-color-dark` and the `clay-shadow-*` mixins.

### Fixed

- A button stayed pressed forever if the focus moved while `Enter` or `Space` was held.
- Clicks near the top edge of a large button were lost, and hovering its bottom edge flickered.
- A disabled button let clicks through to whatever was behind it.
- Labels under 4.5:1 on some tones, and invisible for a tenth of a second when lighting up at night.
- Fields had no label, and disappeared in forced colors.
- The custom elements crashed when a framework rendered their content again.

## 0.1.0-dev.1

First preview: `ClayButton` and `ClayCard`.
