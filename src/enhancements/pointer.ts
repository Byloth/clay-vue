import { findTarget } from "./_shared";
import type { Disposer } from "./_shared";

const _PROPERTIES = ["--_clay-pointer-x", "--_clay-pointer-y", "--_clay-pointer-presence"];

const _normalize = (value: number): string => Math.min(1, Math.max(-1, value)).toFixed(3);

/**
 * Tells the element under the pointer where the pointer is.
 *
 * Writes `--_clay-pointer-x` / `--_clay-pointer-y` (-1 … 1 from its center) and
 *  `--_clay-pointer-presence` (0 or 1). It only writes the *target*: the three
 *  are registered properties, so a plain CSS `transition` does the easing, at
 *  the same speed on a 60Hz and on a 144Hz screen.
 */
export function enhancePointer(root: Document): Disposer
{
    const _hovered = new Map<number, HTMLElement>();

    const _abort = new AbortController();
    const _options = { capture: true, passive: true, signal: _abort.signal };

    const _leave = (pointerId: number): void =>
    {
        const el = _hovered.get(pointerId);
        if (!(el)) { return; }

        _hovered.delete(pointerId);
        for (const property of _PROPERTIES) { el.style.removeProperty(property); }
    };
    const _follow = (event: PointerEvent): void =>
    {
        const el = _hovered.get(event.pointerId);
        if (!(el)) { return; }

        const { left, top, width, height } = el.getBoundingClientRect();
        if (!(width) || !(height)) { return; }

        el.style.setProperty("--_clay-pointer-x", _normalize(((event.clientX - left) / width) * 2 - 1));
        el.style.setProperty("--_clay-pointer-y", _normalize(((event.clientY - top) / height) * 2 - 1));
        el.style.setProperty("--_clay-pointer-presence", "1");
    };

    root.addEventListener("pointerover", (event: PointerEvent): void =>
    {
        const el = findTarget(event);
        if (el === (_hovered.get(event.pointerId) ?? null)) { return; }

        _leave(event.pointerId);
        if (!(el)) { return; }

        _hovered.set(event.pointerId, el);
        _follow(event);

    }, _options);
    root.addEventListener("pointermove", _follow, _options);

    // `pointerout` with nowhere to go: the pointer left the page or was lifted.
    root.addEventListener("pointerout", (event: PointerEvent): void =>
    {
        if (!(event.relatedTarget)) { _leave(event.pointerId); }

    }, _options);
    root.addEventListener("pointercancel", (event: PointerEvent): void => _leave(event.pointerId), _options);

    return (): void =>
    {
        _abort.abort();

        for (const pointerId of [..._hovered.keys()]) { _leave(pointerId); }
    };
}
