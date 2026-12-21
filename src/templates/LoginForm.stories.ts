import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { fn } from "storybook/test";

import LoginForm from "./LoginForm.vue";

interface StoryArgs
{
    error: string;

    onSubmit: (credentials: { email: string, password: string }) => void;
}

const meta: Meta<StoryArgs> = {
    title: "Templates/LoginForm",
    component: LoginForm,
    tags: ["autodocs"],
    parameters: {
        docs: { description: { component: "A recipe, not a component: copy it and make it yours." } }
    },
    argTypes: {
        error: {
            name: "Error",
            type: { name: "string", required: false },
            description: "What went wrong with the last attempt.",
            table: {
                category: "Component's",
                defaultValue: { summary: "" },
                type: { summary: "string" }
            },
            control: "text"
        },

        onSubmit: {
            name: "Submit",
            description: "Fired with the credentials once the browser is happy with the fields.",
            table: {
                category: "Events",
                type: { summary: "{ email: string, password: string }" }
            },
            control: false
        }
    },
    args: {
        error: "",

        onSubmit: fn()
    }
};

export const Primary: StoryObj<StoryArgs> = {
    render: (args: StoryArgs) => ({
        components: { LoginForm },
        setup: () => ({ args }),
        template: `
            <LoginForm :error="args.error"
                       style="margin: 2rem auto; max-width: 24rem;"
                       @submit="args.onSubmit" />
        `
    })
};

export const Glass: StoryObj<StoryArgs> = {
    render: (args: StoryArgs) => ({
        components: { LoginForm },
        setup: () => ({ args }),
        template: `
            <div style="background: linear-gradient(120deg, var(--clay-color-sun), var(--clay-color-coral) 35%,
                                                            var(--clay-color-lilac) 70%, var(--clay-color-mint));
                        padding: 3rem;">
                <LoginForm :error="args.error"
                           glass
                           style="margin: 0 auto; max-width: 24rem;"
                           @submit="args.onSubmit" />
            </div>
        `
    })
};

export default meta;
