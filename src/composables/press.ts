import { onMounted, ref } from "vue";
import type { Ref } from "vue";
import { useEventListener } from "@vueuse/core";

import type { Timeout } from "../types";

/**
 * Keeps an element "pressed" for at least one ease duration.
 *
 * A quick tap would otherwise release before the squash has had the
 *  time to play. Works for mouse, touch, pen, `Space` and `Enter`.
 *
 * It's an enhancement only: without it, the CSS `:active` state still works.
 */
export function usePress($el: Ref<HTMLElement | null>): Ref<boolean>
{
    const pressed = ref(false);

    let _easeDuration = 333;
    let _timestamp = 0;
    let _timeoutId: Timeout | null = null;

    const _press = (timestamp: number): void =>
    {
        if (_timeoutId) { clearTimeout(_timeoutId); }
        _timeoutId = null;
        _timestamp = timestamp;

        pressed.value = true;
    };
    const _release = (timestamp: number): void =>
    {
        if (!(pressed.value) || (_timeoutId)) { return; }

        const remaining = _easeDuration - (timestamp - _timestamp);
        if (remaining <= 0)
        {
            pressed.value = false;

            return;
        }

        _timeoutId = setTimeout((): void =>
        {
            pressed.value = false;
            _timeoutId = null;

        }, remaining);
    };

    const _isPressKey = (event: KeyboardEvent): boolean => ((event.key === "Enter") || (event.key === " "));

    onMounted((): void =>
    {
        if (!($el.value)) { return; }

        const computedStyle = window.getComputedStyle($el.value);
        const propertyValue = computedStyle.getPropertyValue("--clay-ease-duration");

        const easeDuration = parseFloat(propertyValue);
        if (!(Number.isNaN(easeDuration)))
        {
            _easeDuration = (propertyValue.trim().endsWith("ms")) ? easeDuration : easeDuration * 1000;
        }

        useEventListener($el, "pointerdown", (event: PointerEvent): void =>
        {
            if (event.button === 0) { _press(event.timeStamp); }
        });
        useEventListener($el, "keydown", (event: KeyboardEvent): void =>
        {
            if (!(event.repeat) && _isPressKey(event)) { _press(event.timeStamp); }
        });
        useEventListener($el, "keyup", (event: KeyboardEvent): void =>
        {
            if (_isPressKey(event)) { _release(event.timeStamp); }
        });

        useEventListener("pointerup", (event: PointerEvent): void => _release(event.timeStamp));
        useEventListener("pointercancel", (event: PointerEvent): void => _release(event.timeStamp));
    });

    return pressed;
}
