<script lang="ts" setup>
    import { computed, useTemplateRef } from "vue";
    import type { ButtonHTMLAttributes, Component } from "vue";

    import { useEnhancements } from "../composables/enhancements";
    import type { Size, Tone } from "../types";

    // The native attributes and events are typed here but not declared as props:
    //  they simply fall through to the root element.
    interface ClayButtonProps extends /* @vue-ignore */ Omit<ButtonHTMLAttributes, "disabled" | "onClick" | "type">
    {
        /** What to render instead of a `<button>`: a `RouterLink`, for instance. */
        as?: string | Component;

        /** Renders a link. */
        href?: string;

        type?: "button" | "submit" | "reset";
        size?: Size;
        tone?: Tone;
        block?: boolean;

        /** Makes it a toggle, `v-model:pressed` included. Left out, it's an ordinary button. */
        pressed?: boolean;

        disabled?: boolean;

        /** Busy: keeps its place and the focus, but ignores clicks. */
        loading?: boolean;
    }

    const props = withDefaults(defineProps<ClayButtonProps>(), {
        as: undefined,
        href: undefined,

        // A native `<button>` submits the form around it unless told otherwise.
        type: "button",
        size: "medium",
        tone: "primary",

        // A missing boolean would otherwise be `false`: a toggle, and off.
        pressed: undefined
    });

    const emit = defineEmits<{ "click": [event: MouseEvent], "update:pressed": [value: boolean] }>();

    const $el = useTemplateRef<HTMLElement | { $el: HTMLElement }>("$el");

    const inert = computed((): boolean => (props.disabled) || (props.loading));

    const tag = computed((): string | Component => props.as ?? ((props.href === undefined) ? "button" : "a"));
    const classes = computed((): Record<string, boolean> => ({
        [`clay-button--${props.size}`]: props.size !== "medium",
        [`clay-button--${props.tone}`]: props.tone !== "primary",
        "clay-button--block": props.block
    }));

    const attributes = computed((): Record<string, unknown> =>
    {
        const common = {
            "aria-busy": props.loading || undefined,
            "aria-disabled": inert.value || undefined,
            "aria-pressed": props.pressed
        };

        if (tag.value === "button")
        {
            // `disabled` alone says it all; while loading the button keeps the
            //  focus instead, so whoever pressed it doesn't lose their place.
            return {
                ...common,

                "aria-disabled": props.loading || undefined,
                "disabled": props.disabled,
                "type": props.type
            };
        }

        // Any other component (a `RouterLink`) finds its own `href`.
        if (props.href === undefined) { return common; }

        // There's no such thing as a disabled link: without `href` it's just text.
        return inert.value ? { ...common, role: "link" } : { ...common, href: props.href };
    });

    // On its way down, before whatever is listening (a `RouterLink` included).
    const onClickCapture = (event: MouseEvent): void =>
    {
        if (!(inert.value)) { return; }

        event.preventDefault();
        event.stopImmediatePropagation();
    };
    const onClick = (event: MouseEvent): void =>
    {
        if (props.pressed !== undefined) { emit("update:pressed", !(props.pressed)); }
        emit("click", event);
    };

    const element = computed((): HTMLElement | null =>
    {
        const el = $el.value;

        return ((el) && ("$el" in el)) ? el.$el : (el ?? null);
    });

    // An enhancement: with JS off the button still hovers, focuses and
    //  squashes through CSS alone.
    useEnhancements();

    defineExpose({
        element: element,

        focus: (options?: FocusOptions): void => element.value?.focus(options),
        blur: (): void => element.value?.blur(),
        click: (): void => element.value?.click()
    });
</script>

<template>
    <component :is="tag"
               ref="$el"
               class="clay-button"
               :class="classes"
               v-bind="attributes"
               @click="onClick"
               @click.capture="onClickCapture">
        <span class="clay-button__label"><slot></slot></span>
    </component>
</template>

