import { onBeforeUnmount, onMounted } from "vue";
import type { Ref } from "vue";
import { useEventListener } from "@vueuse/core";

const _SMOOTHING = 0.2;
const _THRESHOLD = 0.004;

/**
 * Tells an element where the pointer is, so it can lean toward it.
 *
 * Writes three custom properties on the element, eased frame by frame:
 *  `--clay-pointer-x` / `--clay-pointer-y` (-1 … 1 from its center) and
 *  `--clay-pointer-presence` (0 … 1). The lamp of the scene never moves:
 *  what to do with these (a tilt, a glint) is up to the component's CSS.
 *
 * It's an enhancement only: without it, the element simply doesn't lean.
 */
export function useLean($el: Ref<HTMLElement | null>): void
{
    const _current = { x: 0, y: 0, presence: 0 };
    const _target = { x: 0, y: 0, presence: 0 };

    let _frameId: number | null = null;

    const _clamp = (value: number): number => Math.min(1, Math.max(-1, value));
    const _tick = (): void =>
    {
        _frameId = null;

        const el = $el.value;
        if (!(el)) { return; }

        _current.x += (_target.x - _current.x) * _SMOOTHING;
        _current.y += (_target.y - _current.y) * _SMOOTHING;
        _current.presence += (_target.presence - _current.presence) * _SMOOTHING;

        const distance = Math.abs(_target.x - _current.x) +
            Math.abs(_target.y - _current.y) +
            Math.abs(_target.presence - _current.presence);

        if ((distance < _THRESHOLD) && (_target.presence === 0))
        {
            _current.x = _current.y = _current.presence = 0;

            el.style.removeProperty("--clay-pointer-x");
            el.style.removeProperty("--clay-pointer-y");
            el.style.removeProperty("--clay-pointer-presence");

            return;
        }

        el.style.setProperty("--clay-pointer-x", _current.x.toFixed(3));
        el.style.setProperty("--clay-pointer-y", _current.y.toFixed(3));
        el.style.setProperty("--clay-pointer-presence", _current.presence.toFixed(3));

        if (distance >= _THRESHOLD) { _frameId = requestAnimationFrame(_tick); }
    };
    const _aim = (x: number, y: number, presence: number): void =>
    {
        _target.x = x;
        _target.y = y;
        _target.presence = presence;

        if (_frameId === null) { _frameId = requestAnimationFrame(_tick); }
    };

    const _follow = (event: PointerEvent): void =>
    {
        const el = $el.value;
        if (!(el)) { return; }

        const rect = el.getBoundingClientRect();
        if (!(rect.width) || !(rect.height)) { return; }

        const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;

        _aim(_clamp(x), _clamp(y), 1);
    };
    const _leave = (): void => _aim(0, 0, 0);

    onMounted((): void =>
    {
        useEventListener($el, "pointermove", _follow, { passive: true });
        useEventListener($el, "pointerdown", _follow, { passive: true });
        useEventListener($el, "pointerleave", _leave, { passive: true });
        useEventListener($el, "pointercancel", _leave, { passive: true });
        useEventListener($el, "pointerup", (event: PointerEvent): void =>
        {
            // A finger doesn't hover: once lifted, it's gone.
            if (event.pointerType !== "mouse") { _leave(); }

        }, { passive: true });
    });
    onBeforeUnmount((): void =>
    {
        if (_frameId !== null) { cancelAnimationFrame(_frameId); }
    });
}
