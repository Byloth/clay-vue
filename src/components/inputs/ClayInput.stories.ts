import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { fn } from "storybook/test";

import type { InputType, Size } from "../../types";

import ClayInput from "./ClayInput.vue";

interface StoryArgs
{
    label: string;
    labelHidden: boolean;
    hint: string;
    error: string;
    placeholder: string;
    size: Size;
    type: InputType;

    onUpdate: (value: string) => void;
}

const meta: Meta<StoryArgs> = {
    title: "Inputs/ClayInput",
    component: ClayInput,
    tags: ["autodocs"],
    parameters: {
        docs: {
            description: {
                component: "A well you type a line of text in. " +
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
        type: {
            name: "Type",
            type: { name: "string", required: false },
            description: "The kind of text the field takes. Only the ones you type in.",
            table: {
                category: "Component's",
                defaultValue: { summary: "text" },
                type: { summary: "text | email | password | search | tel | url | number | date | …" }
            },
            control: "select",
            options: ["text", "email", "password", "search", "tel", "url", "number", "date"]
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
                type: { summary: "string | number" }
            },
            control: false
        }
    },
    args: {
        label: "Email",
        labelHidden: false,
        hint: "We never share it.",
        error: "",
        placeholder: "you@example.com",
        size: "medium",
        type: "email",

        onUpdate: fn()
    },
    render: (args) => ({
        components: { ClayInput },
        setup: () => ({ args }),
        template: `
            <ClayInput :label="args.label"
                       :label-hidden="args.labelHidden"
                       :hint="args.hint"
                       :error="args.error"
                       :size="args.size"
                       :type="args.type"
                       :placeholder="args.placeholder"
                       style="margin: 2rem auto; max-width: 20rem;"
                       @update:model-value="args.onUpdate" />
        `
    })
};

export const Default: StoryObj<StoryArgs> = {};
export const Invalid: StoryObj<StoryArgs> = { args: { error: "This doesn't look like an email." } };

/** Whatever goes in the `prefix` and `suffix` slots sits in the well, beside the control. */
export const Slots: StoryObj<StoryArgs> = {
    args: { label: "Price", hint: "", placeholder: "0.00", type: "number" },
    render: (args) => ({
        components: { ClayInput },
        setup: () => ({ args }),
        template: `
            <ClayInput :label="args.label"
                       :hint="args.hint"
                       :error="args.error"
                       :size="args.size"
                       :type="args.type"
                       :placeholder="args.placeholder"
                       style="margin: 2rem auto; max-width: 20rem;"
                       @update:model-value="args.onUpdate">
                <template #prefix><i class="fa-solid fa-tag" aria-hidden="true"></i></template>
                <template #suffix>EUR</template>
            </ClayInput>
        `
    })
};

export default meta;
