import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { fn } from "storybook/test";
import { ref } from "vue";

import type { Size, Tone } from "../types";

import ClayButton from "./ClayButton.vue";

interface StoryArgs
{
    label: string;
    tone: Tone;
    size: Size;
    block: boolean;
    disabled: boolean;
    loading: boolean;

    onClick: () => void;
}

const _tones: Tone[] = [
    "primary", "neutral",
    "coral", "sun", "mint", "lilac", "rose",
    "success", "warning", "danger", "info"
];

const _flag = (name: string, description: string): Record<string, unknown> => ({
    name: name,
    type: { name: "boolean", required: false },
    description: description,
    table: {
        category: "Component's",
        defaultValue: { summary: "false" },
        type: { summary: "boolean" }
    },
    control: "boolean"
});

const meta: Meta<StoryArgs> = {
    title: "ClayButton",
    component: ClayButton,
    tags: ["autodocs"],
    parameters: {
        docs: {
            description: {
                component: "Something to press: it comes toward the pointer, sinks into the surface, springs back. " +
                    "It's always a native `<button>`, or an `<a>` when it's given an `href`."
            }
        }
    },
    argTypes: {
        label: {
            name: "Text",
            type: { name: "string", required: true },
            description: "The text displayed on the button (the default slot).",
            table: {
                category: "Component's",
                defaultValue: { summary: "" },
                type: { summary: "string" }
            },
            control: "text"
        },
        tone: {
            name: "Tone",
            type: { name: "string", required: false },
            description: "What it's made of. For a color of your own, set `--clay-button-tone`: the ink picks itself.",
            table: {
                category: "Component's",
                defaultValue: { summary: "primary" },
                type: { summary: _tones.join(" | ") }
            },
            control: "select",
            options: _tones
        },
        size: {
            name: "Size",
            type: { name: "string", required: false },
            description: "The size of the button. It only changes its `font-size`: the rest is in `em`.",
            table: {
                category: "Component's",
                defaultValue: { summary: "medium" },
                type: { summary: "small | medium | large" }
            },
            control: {
                type: "select",
                labels: {
                    small: "Small",
                    medium: "Medium",
                    large: "Large"
                }
            },
            options: ["small", "medium", "large"]
        },
        block: _flag("Block", "Takes all the width there is."),
        disabled: _flag("Disabled", "Dry clay: solid, but there's no life in it."),
        loading: _flag("Loading", "Busy: it keeps its place and the focus, but ignores clicks."),

        onClick: {
            name: "Click",
            description: "Fired when the button is clicked. Never while it's disabled or loading.",
            table: {
                category: "Events",
                type: { summary: "MouseEvent" }
            },
            control: false
        }
    },
    args: {
        label: "Click me!",
        tone: "primary",
        size: "medium",
        block: false,
        disabled: false,
        loading: false,

        onClick: fn()
    }
};

export const Primary: StoryObj<StoryArgs> = {
    render: (args: StoryArgs) => ({
        components: { ClayButton },
        setup: () => ({ args }),
        template: `
            <ClayButton :block="args.block"
                        :disabled="args.disabled"
                        :loading="args.loading"
                        :size="args.size"
                        :tone="args.tone"
                        @click="args.onClick">
                {{ args.label }}
            </ClayButton>
        `
    })
};

export const Tones: StoryObj<StoryArgs> = {
    render: (args: StoryArgs) => ({
        components: { ClayButton },
        setup: () => ({ args: args, tones: _tones }),
        template: `
            <div style="display: flex; flex-wrap: wrap; gap: 1em; justify-content: center;">
                <ClayButton v-for="tone in tones"
                            :key="tone"
                            :disabled="args.disabled"
                            :loading="args.loading"
                            :size="args.size"
                            :tone="tone"
                            @click="args.onClick">
                    {{ tone }}
                </ClayButton>
            </div>
        `
    })
};

/** Bound to `v-model:pressed`, it stays down until it's pressed again. */
export const Toggle: StoryObj<StoryArgs> = {
    args: { label: "Favorite", tone: "rose" },
    render: (args: StoryArgs) => ({
        components: { ClayButton },
        setup: () => ({ args: args, pressed: ref(true) }),
        template: `
            <ClayButton v-model:pressed="pressed"
                        :disabled="args.disabled"
                        :size="args.size"
                        :tone="args.tone"
                        @click="args.onClick">
                <i class="fa-solid fa-heart" aria-hidden="true"></i>
                {{ args.label }}
            </ClayButton>
        `
    })
};

/** The very same look with no JavaScript at all: a class, or an element wrapped around a native control. */
export const PlainHtml: StoryObj<StoryArgs> = {
    name: "Plain HTML",
    render: (args: StoryArgs) => ({
        setup: () => ({ args }),
        template: `
            <div style="display: flex; flex-wrap: wrap; gap: 1em; justify-content: center;">
                <button class="clay-button clay-button--mint" type="button" @click="args.onClick">
                    A class
                </button>
                <component is="clay-button" tone="lilac">
                    <button type="button" @click="args.onClick">An element</button>
                </component>
            </div>
        `
    })
};

export default meta;
