import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { fn } from "storybook/test";

import type { Size } from "../../types";

import ClayTextarea from "./ClayTextarea.vue";

interface StoryArgs
{
    label: string;
    labelHidden: boolean;
    hint: string;
    error: string;
    placeholder: string;
    size: Size;

    onUpdate: (value: string) => void;
}

const meta: Meta<StoryArgs> = {
    title: "Inputs/ClayTextarea",
    component: ClayTextarea,
    tags: ["autodocs"],
    parameters: {
        docs: {
            description: {
                component: "A well you write in. Drag its sharp corner to make room. " +
                    "Any native attribute (`name`, `required`, `autocomplete`, `aria-*`…) goes to the control, " +
                    "while `class` and `style` go to the whole field."
            }
        }
    },
    argTypes: {
        label: {
            name: "Label",
            type: { name: "string", required: true },
            description: "The name of the field. Always required, even when it's not displayed.",
            table: {
                category: "Component's",
                type: { summary: "string" }
            },
            control: "text"
        },
        labelHidden: {
            name: "Hidden label",
            type: { name: "boolean", required: false },
            description: "Keeps the label for assistive technologies only.",
            table: {
                category: "Component's",
                defaultValue: { summary: "false" },
                type: { summary: "boolean" }
            },
            control: "boolean"
        },
        hint: {
            name: "Hint",
            type: { name: "string", required: false },
            description: "A line of help under the field, read together with its label.",
            table: {
                category: "Component's",
                defaultValue: { summary: "" },
                type: { summary: "string" }
            },
            control: "text"
        },
        error: {
            name: "Error",
            type: { name: "string", required: false },
            description: "What's wrong with the value. When set, the field is marked as invalid.",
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
            description: "The size of the field. It matches the one of `ClayButton`.",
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
        placeholder: {
            name: "Placeholder",
            type: { name: "string", required: false },
            description: "An example of a value, never a replacement for the label. It's the native attribute.",
            table: {
                category: "Native attributes",
                defaultValue: { summary: "" },
                type: { summary: "string" }
            },
            control: "text"
        },

        onUpdate: {
            name: "Update",
            description: "Fired whenever the value changes — the `v-model` event (`update:modelValue`).",
            table: {
                category: "Events",
                type: { summary: "string" }
            },
            control: false
        }
    },
    args: {
        label: "About you",
        labelHidden: false,
        hint: "A couple of lines are enough.",
        error: "",
        placeholder: "I make things out of clay…",
        size: "medium",

        onUpdate: fn()
    },
    render: (args) => ({
        components: { ClayTextarea },
        setup: () => ({ args }),
        template: `
            <ClayTextarea :label="args.label"
                          :label-hidden="args.labelHidden"
                          :hint="args.hint"
                          :error="args.error"
                          :size="args.size"
                          :placeholder="args.placeholder"
                          style="margin: 2rem auto; max-width: 20rem;"
                          @update:model-value="args.onUpdate" />
        `
    })
};

export const Default: StoryObj<StoryArgs> = {};
export const Invalid: StoryObj<StoryArgs> = { args: { error: "Write at least a line." } };

export default meta;
