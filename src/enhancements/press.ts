import { findTarget, isInert } from "./_shared";
import type { Disposer } from "./_shared";

type PressId = number | "keyboard";
interface Press { el: HTMLElement }

const _ATTRIBUTE = "data-clay-pressed";

// Halfway through its duration a spring is already as deep as it goes: the rest is
//  settling. Waiting for that too would swallow the second of two quick taps.
const _BOTTOM = 0.5;

/**
 * How long until the element looks fully pressed, in milliseconds.
 *
 * It asks the browser for the transitions it's actually running instead of
 *  reading a duration back: whatever the CSS says (a longer spring, reduced
 *  motion, no transition at all) is what happens here too.
 */
const _untilBottom = (el: HTMLElement): number =>
{
    const remainings = el.getAnimations()
        .filter((animation) => (animation instanceof CSSTransition) &&
            (animation.transitionProperty.startsWith("--_clay-state-")))
        .map(({ currentTime, effect }) =>
        {
            const duration = Number(effect?.getComputedTiming().duration ?? 0);

            return (duration * _BOTTOM) - Number(currentTime ?? 0);
        });

    return Math.max(0, ...remainings);
};

/**
 * Keeps whatever is pressed down until the squash has fully played.
 *
 * CSS alone already squashes on `:active`; a quick tap, though, may let go
 *  halfway through, and `Enter` never sets `:active` at all. One set of
 *  listeners serves the whole document, however many buttons it has.
 *
 * What looks pressed is always what a release would activate: dragging the
 *  mouse out pops the button back, a scroll or a lost focus lets it go.
 */
export function enhancePress(root: Document): Disposer
{
    const _presses = new Map<PressId, Press>();

    const _abort = new AbortController();
    const _options = { capture: true, passive: true, signal: _abort.signal };

    const _start = (id: PressId, el: HTMLElement): void =>
    {
        _presses.set(id, { el });
        el.setAttribute(_ATTRIBUTE, "");
    };
    const _release = (id: PressId, press: Press): void =>
    {
        // Unless it's been pressed again in the meantime.
        if (_presses.get(id) === press) { _presses.delete(id); }

        // Someone else may still be holding it: a second finger, for instance.
        for (const { el } of _presses.values())
        {
            if (el === press.el) { return; }
        }

        press.el.removeAttribute(_ATTRIBUTE);
    };
    const _end = (id: PressId, immediately = false): void =>
    {
        const press = _presses.get(id);
        if (!(press)) { return; }

        const remaining = (immediately) ? 0 : _untilBottom(press.el);
        if (remaining <= 0) { return _release(id, press); }

        setTimeout((): void => _release(id, press), remaining);
    };
    const _endAll = (): void =>
    {
        for (const id of [..._presses.keys()]) { _end(id, true); }
    };

    root.addEventListener("pointerdown", (event: PointerEvent): void =>
    {
        if (event.button !== 0) { return; }

        const el = findTarget(event);
        if ((el) && !(isInert(el))) { _start(event.pointerId, el); }

    }, _options);

    root.addEventListener("pointerup", (event: PointerEvent): void => _end(event.pointerId), _options);
    root.addEventListener("pointercancel", (event: PointerEvent): void => _end(event.pointerId, true), _options);

    // Out of the button a release wouldn't click it; back inside, it would again.
    root.addEventListener("pointerover", (event: PointerEvent): void =>
    {
        // With no button down it's not a press anymore, only what's left of it.
        const press = _presses.get(event.pointerId);
        if (!(press) || !(event.buttons)) { return; }

        press.el.toggleAttribute(_ATTRIBUTE, findTarget(event) === press.el);

    }, _options);

    root.addEventListener("keydown", (event: KeyboardEvent): void =>
    {
        if (event.repeat) { return; }
        if ((event.key !== "Enter") && (event.key !== " ")) { return; }

        const el = findTarget(event);
        if (!(el) || (isInert(el))) { return; }

        // `Space` scrolls the page on a link: it doesn't activate it.
        if ((event.key === " ") && (el instanceof HTMLAnchorElement)) { return; }

        _start("keyboard", el);

    }, _options);

    // The key may well be released somewhere else: `Tab`, a dialog that opened, a
    //  button that disabled itself, another window.
    root.addEventListener("keyup", (event: KeyboardEvent): void =>
    {
        if ((event.key === "Enter") || (event.key === " ")) { _end("keyboard"); }

    }, _options);
    root.addEventListener("focusout", (): void => _end("keyboard"), _options);

    window.addEventListener("blur", _endAll, { signal: _abort.signal });

    return (): void =>
    {
        _abort.abort();
        _endAll();
    };
}
