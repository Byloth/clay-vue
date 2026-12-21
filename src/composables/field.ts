import { computed, useAttrs, useId } from "vue";
import type { ComputedRef } from "vue";

import type { Size } from "../types";

/** What every text field has in common, whatever native control it wraps. */
export interface FieldProps
{
    /** Left out, a unique one is generated: the same on the server and on the client. */
    id?: string;

    /** Required on purpose: a field nobody can name isn't accessible. */
    label: string;

    /** Keeps the label for assistive technologies only, when the design has no room for it. */
    labelHidden?: boolean;

    hint?: string;

    /** What's wrong with the value. It also marks the field as invalid. */
    error?: string;

    size?: Size;
}

interface Field
{
    id: ComputedRef<string>;

    /** What goes on the whole field: `class` and `style`. */
    root: ComputedRef<Record<string, unknown>>;

    /** What goes on the native control: any other attribute, plus the ARIA wiring. */
    control: ComputedRef<Record<string, unknown>>;
}

/** Ties a control to its label, its hint and its error message. */
export function useField(props: Readonly<FieldProps>): Field
{
    const attrs = useAttrs();
    const _uniqueId = useId();

    const id = computed((): string => props.id ?? _uniqueId);

    const root = computed((): Record<string, unknown> => ({ class: attrs.class, style: attrs.style }));
    const control = computed((): Record<string, unknown> =>
    {
        const { class: _class, style: _style, ...rest } = attrs;

        const descriptions = [
            (props.error) ? `${id.value}-error` : null,
            (props.hint) ? `${id.value}-hint` : null,
            rest["aria-describedby"]

        ].filter(Boolean);

        return {
            ...rest,

            "id": id.value,
            "aria-describedby": descriptions.join(" ") || undefined,
            "aria-invalid": (props.error) ? true : rest["aria-invalid"]
        };
    });

    return { id, root, control };
}
