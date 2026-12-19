import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { fn } from "storybook/test";

import ClayButton from "./ClayButton.vue";

interface StoryArgs
{
    label: string;
    size: "small" | "default" | "large";

    onClick: () => void;
}

const meta: Meta<StoryArgs> = {
    title: "ClayButton",
    component: ClayButton,
    tags: ["autodocs"],
    argTypes: {
        label: {
            name: "Text",
            type: { name: "string", required: true },
            description: "The text displayed on the button.",
            table: {
                category: "Component's",
                defaultValue: { summary: "" },
                type: { summary: "string" }
            },
            control: "text"
        },
        size: {
            name: "Size",
            type: { name: "string", required: false },
            description: "The size of the button.",
            table: {
                category: "Component's",
                defaultValue: { summary: "default" },
                type: { summary: "small | default | large" }
            },
            control: {
                type: "select",
                labels: {
                    small: "Small",
                    default: "Default",
                    large: "Large"
                }
            },
            options: ["small", "default", "large"]
        },

        onClick: {
            name: "Click",
            description: "Fired when the button is clicked (native event pass-through).",
            table: {
                category: "Events",
                type: { summary: "MouseEvent" }
            },
            control: false
        }
    },
    args: {
        label: "Click me!",
        size: "default",

        onClick: fn()
    }
};

export const Primary: StoryObj<StoryArgs> = {
    render: (args: StoryArgs) => ({
        components: { ClayButton },
        setup: () => ({ args }),
        template: `
            <ClayButton :small="args.size === 'small'"
                        :large="args.size === 'large'"
                        @click="args.onClick">
                {{ args.label }}
            </ClayButton>
        `
    })
};

export const Tones: StoryObj<StoryArgs> = {
    render: (args: StoryArgs) => ({
        components: { ClayButton },
        setup: () =>
        {
            const tones = ["primary", "coral", "sun", "mint", "lilac", "rose", "success", "warning", "danger"];

            return { args, tones };
        },
        template: `
            <div style="display: flex; flex-wrap: wrap; gap: 1em; justify-content: center;">
                <ClayButton v-for="tone in tones"
                            :key="tone"
                            :small="args.size === 'small'"
                            :large="args.size === 'large'"
                            :style="{ '--clay-button-color-background': 'var(--clay-color-' + tone + ')' }"
                            @click="args.onClick">
                    {{ tone }}
                </ClayButton>
            </div>
        `
    })
};

export default meta;
