<script lang="ts" setup>
    import { computed, ref } from "vue";

    import { usePointer } from "../composables/pointer";
    import { usePress } from "../composables/press";

    const props = defineProps({
        small: {
            default: false,
            type: Boolean
        },
        large: {
            default: false,
            type: Boolean
        }
    });

    const $el = ref<HTMLButtonElement | null>(null);

    // Both are enhancements: with JS off the button still
    //  hovers, focuses and squashes through CSS alone.
    const active = usePress($el);
    usePointer($el);

    const classes = computed((): Record<string, boolean> => ({
        "clay-button--small": props.small,
        "clay-button--large": props.large,
        "clay-button--active": active.value
    }));
</script>

<template>
    <button ref="$el"
            class="clay-button"
            :class="classes">
        <span class="clay-button__label"><slot></slot></span>
    </button>
</template>

<style lang="scss">
    @use "@/assets/scss/layers";
    @use "@/assets/scss/mixins";

    @layer clay.theme
    {
        // Only plain values live here. Tokens that alias another token
        //  (`--clay-button-color-background`, `--clay-button-color-text`,
        //  `--clay-button-color-outline`, `--clay-button-roundness`) are
        //  fallbacks at the point of use instead, so that overriding the
        //  aliased token on any wrapper still reaches the button.
        :root
        {
            --clay-button-spacing-x: 1.2em;
            --clay-button-spacing-y: 0.55em;

            --clay-button-growth: 0.12em;
        }
    }

    @layer clay.components
    {
        .clay-button
        {
            @include mixins.clay-light;
            @include mixins.clay-rest;
            @include mixins.clay-paint(var(--clay-button-color-background, var(--clay-color-primary)));

            --clay-pointer-x: 0;
            --clay-pointer-y: 0;
            --clay-pointer-presence: 0;

            --_clay-grow: calc(var(--clay-button-growth) * var(--clay-prefers-motion));

            // Where the press lands, -0.7 … 0.7 on each axis:
            //  0 until pressed, and 0 without a pointer.
            --_clay-bias: calc(var(--clay-pointer-presence) * var(--clay-state-press) *
                               var(--clay-prefers-motion) * 0.7);
            --_clay-bx: calc(var(--clay-pointer-x) * var(--_clay-bias));
            --_clay-by: calc(var(--clay-pointer-y) * var(--_clay-bias));

            // Shorthands for the long shadow lists below.
            --_clay-depth: var(--clay-state-depth);
            --_clay-press: var(--clay-state-press);
            --_clay-at: calc(50% + var(--clay-pointer-x) * 50%) calc(50% + var(--clay-pointer-y) * 50%);
            --_clay-dent: calc(var(--clay-pointer-presence) * var(--_clay-press));
            --_clay-glint: calc(var(--clay-pointer-presence) * (1 - var(--_clay-press)));

            background: transparent;
            border: 0.0625em solid transparent;
            border-radius: var(--clay-button-roundness, var(--clay-shape-button));
            box-sizing: border-box;
            color: var(--clay-button-color-text, var(--_clay-ink));
            corner-shape: var(--clay-shape-corner);
            cursor: pointer;
            font-family: inherit;
            font-size: 1em;
            font-weight: bold;
            isolation: isolate;
            line-height: 1.3;
            margin: 0;
            outline: none;
            padding: var(--clay-button-spacing-y) var(--clay-button-spacing-x);
            position: relative;
            text-align: center;
            text-shadow: 0 0.045em 0.02em oklch(from var(--_clay-ink) calc(1 - l) 0 0 / 0.35);
            touch-action: manipulation;

            transition: --clay-state-grow-x var(--clay-ease-duration) var(--clay-ease-function),
                        --clay-state-grow-y var(--clay-ease-duration) var(--clay-ease-function),
                        --clay-state-lift var(--clay-ease-duration) var(--clay-ease-function),
                        --clay-state-depth var(--clay-ease-duration) var(--clay-ease-function),
                        --clay-state-scale-x var(--clay-ease-duration) var(--clay-ease-function),
                        --clay-state-scale-y var(--clay-ease-duration) var(--clay-ease-function),
                        --clay-state-press var(--clay-ease-duration) ease-out,
                        --clay-state-glow var(--clay-ease-duration) ease-out,
                        --clay-state-ring calc(var(--clay-ease-duration) / 2) ease-out,
                        color calc(var(--clay-ease-duration) / 2) ease-out;

            translate: 0 calc(-1 * var(--clay-state-lift));
            user-select: none;
            -webkit-tap-highlight-color: transparent;

            // The body lives on `::before` and the sheen on `::after`: growing
            //  them by a fixed amount squashes a 40px and a 400px button by the
            //  same few pixels, and the box itself never changes.
            &::before,
            &::after
            {
                border-radius: inherit;
                content: "";
                corner-shape: inherit;

                // A press sinks the side it lands on and the
                //  clay bulges out of the opposite one.
                inset: calc(-1 * var(--clay-state-grow-y) * (1 - var(--_clay-by)))
                       calc(-1 * var(--clay-state-grow-x) * (1 - var(--_clay-bx)))
                       calc(-1 * var(--clay-state-grow-y) * (1 + var(--_clay-by)))
                       calc(-1 * var(--clay-state-grow-x) * (1 + var(--_clay-bx)));

                pointer-events: none;
                position: absolute;
                z-index: -1;
            }
            &::before
            {
                background-color: var(--_clay-fill);
                background-image: linear-gradient(calc(var(--clay-light-angle) + 90deg),
                                                  rgba(from #FFFFFF r g b / 0.25),
                                                  rgba(from #000000 r g b / 0.125));
                background-blend-mode: overlay;

                // High-contrast outline, focus ring, the two halos of the night,
                //  then contact, lift and ambient shadows.
                box-shadow: inset 0 0 0 calc(var(--clay-prefers-contrast) * 0.09em) var(--_clay-ink),
                            0 0 0 var(--clay-state-ring) var(--clay-button-color-outline, var(--_clay-ring)),
                            0 0 0.5em 0 rgb(from var(--_clay-on) r g b / calc(0.3 * var(--_clay-halo))),
                            calc(var(--_clay-lx) * 0.25em) calc(var(--_clay-ly) * 0.25em) 0.6em 0
                                rgb(from var(--_clay-on) r g b / calc(0.28 * var(--_clay-halo))),
                            calc(var(--_clay-lx) * 0.03em) calc(var(--_clay-ly) * 0.04em) 0.06em 0
                                rgb(from var(--_clay-shadow) r g b / 0.5),
                            calc(var(--_clay-lx) * var(--_clay-depth) * 0.12em)
                                calc(var(--_clay-ly) * var(--_clay-depth) * 0.12em)
                                calc(0.1em + var(--_clay-depth) * 0.14em)
                                calc(var(--_clay-depth) * -0.05em)
                                rgb(from var(--_clay-shadow) r g b / 0.5),
                            calc(var(--_clay-lx) * var(--_clay-depth) * 0.3em)
                                calc(var(--_clay-ly) * var(--_clay-depth) * 0.3em)
                                calc(var(--_clay-depth) * 0.7em)
                                calc(var(--_clay-depth) * -0.15em)
                                rgb(from var(--_clay-shadow) r g b / calc(0.35 * (1 - var(--clay-theme-emit))));
            }
            &::after
            {
                // On hover, a glint under the pointer. On press it turns into a
                //  thumbprint: dark where the clay sinks, lit on the wall facing
                //  the lamp. All of it sits over the resting hotspot.
                background: radial-gradient(circle at var(--_clay-at),
                                            rgb(255 255 255 / calc(0.3 * var(--_clay-glint))),
                                            rgb(255 255 255 / 0) 65%),
                            radial-gradient(circle at calc(50% + var(--clay-pointer-x) * 50% + var(--_clay-lx) * 0.5em)
                                                      calc(50% + var(--clay-pointer-y) * 50% + var(--_clay-ly) * 0.5em),
                                            rgb(255 255 255 / calc(0.45 * var(--_clay-dent))),
                                            rgb(255 255 255 / 0) 0.9em),
                            radial-gradient(circle at var(--_clay-at),
                                            rgb(0 0 0 / calc(0.24 * var(--_clay-dent))),
                                            rgb(0 0 0 / calc(0.1 * var(--_clay-dent))) 0.6em,
                                            rgb(0 0 0 / 0) 1.3em),
                            radial-gradient(ellipse 70% 42% at calc(50% - var(--_clay-lx) * 30%)
                                                               calc(50% - var(--_clay-ly) * 38%),
                                            rgb(255 255 255 / calc(0.3 * (1 - var(--_clay-press)))),
                                            rgb(255 255 255 / 0) 70%);

                // Rim light, crisp far edge, puff highlight, puff shade and the pressed dimple.
                box-shadow: inset calc(var(--_clay-lx) * 0.03em) calc(var(--_clay-ly) * 0.03em) 0.03em
                                rgb(255 255 255 / calc(0.5 * (1 - var(--_clay-press)))),
                            inset calc(var(--_clay-lx) * -0.0625em) calc(var(--_clay-ly) * -0.0625em) 0.125em
                                rgb(0 0 0 / 0.25),
                            inset calc(var(--_clay-lx) * 0.25em) calc(var(--_clay-ly) * 0.25em) 0.5em
                                rgb(255 255 255 / calc(0.25 * (1 - var(--_clay-press)))),
                            inset calc(var(--_clay-lx) * -0.25em) calc(var(--_clay-ly) * -0.25em) 0.5em
                                rgb(0 0 0 / 0.25),
                            inset 0 0 0.125em rgb(0 0 0 / calc(0.25 * var(--_clay-press)));

                mix-blend-mode: luminosity;
            }

            & > .clay-button__label
            {
                display: inline-block;
                pointer-events: none;
                scale: var(--clay-state-scale-x) var(--clay-state-scale-y);
                translate: calc(var(--_clay-bx) * -0.08em) calc(var(--_clay-by) * -0.05em);
            }

            // No hover that sticks after a tap on touch screens.
            @media (hover: hover)
            {
                &:hover
                {
                    --clay-state-grow-x: var(--_clay-grow);
                    --clay-state-grow-y: var(--_clay-grow);
                    --clay-state-lift: calc(0.0625em * var(--clay-prefers-motion));
                    --clay-state-depth: 2.4;
                    --clay-state-glow: 1;
                    --clay-state-scale-x: calc(1 + 0.05 * var(--clay-prefers-motion));
                    --clay-state-scale-y: calc(1 + 0.05 * var(--clay-prefers-motion));
                }
            }
            &:focus-visible
            {
                --clay-state-grow-x: var(--_clay-grow);
                --clay-state-grow-y: var(--_clay-grow);
                --clay-state-lift: calc(0.0625em * var(--clay-prefers-motion));
                --clay-state-depth: 2.4;
                --clay-state-glow: 1;
                --clay-state-ring: 0.15em;
                --clay-state-scale-x: calc(1 + 0.05 * var(--clay-prefers-motion));
                --clay-state-scale-y: calc(1 + 0.05 * var(--clay-prefers-motion));
            }
            &:active,
            &.clay-button--active
            {
                --clay-state-grow-x: calc(var(--_clay-grow) * 2.4);
                --clay-state-grow-y: calc(var(--_clay-grow) * -0.9);
                --clay-state-lift: calc(-0.2em * var(--clay-prefers-motion));
                --clay-state-depth: 0.2;
                --clay-state-glow: 1;
                --clay-state-press: 1;
                --clay-state-scale-x: calc(1 + 0.1 * var(--clay-prefers-motion));
                --clay-state-scale-y: calc(1 - 0.1 * var(--clay-prefers-motion));
            }
            &:disabled
            {
                cursor: not-allowed;
                filter: saturate(0.4);
                opacity: 0.55;
                pointer-events: none;
            }

            &.clay-button--small
            {
                font-size: 0.75em;
            }
            &.clay-button--large
            {
                font-size: 1.5em;
            }
        }

        @media (forced-colors: active)
        {
            .clay-button
            {
                background: ButtonFace;
                border-color: ButtonText;
                color: ButtonText;
                text-shadow: none;

                &::before,
                &::after
                {
                    display: none;
                }
                &:focus-visible
                {
                    outline: 0.15em solid Highlight;
                    outline-offset: 0.1em;
                }
            }
        }
    }
</style>
