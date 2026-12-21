import type { Meta, StoryObj } from "@storybook/vue3-vite";

import type { Elevation } from "../types";

import ClayCard from "./ClayCard.vue";

interface StoryArgs
{
    elevation: Elevation;
    glass: boolean;
    tag: string;
}

const meta: Meta<StoryArgs> = {
    title: "ClayCard",
    component: ClayCard,
    tags: ["autodocs"],
    parameters: {
        docs: {
            description: {
                component: "A slab of clay other things sit on. It can rise from the surface it's on, or sink into it."
            }
        }
    },
    argTypes: {
        elevation: {
            name: "Elevation",
            type: { name: "string", required: false },
            description: "How far from the surface the card is. `sunk` turns it into a well.",
            table: {
                category: "Component's",
                defaultValue: { summary: "medium" },
                type: { summary: "sunk | none | low | medium | high" }
            },
            control: {
                type: "select",
                labels: {
                    sunk: "Sunk",
                    none: "None",
                    low: "Low",
                    medium: "Medium",
                    high: "High"
                }
            },
            options: ["sunk", "none", "low", "medium", "high"]
        },
        glass: {
            name: "Glass",
            type: { name: "boolean", required: false },
            description: "Lets what's behind the card shine through. " +
                "It stays solid for who asked for less transparency or more contrast.",
            table: {
                category: "Component's",
                defaultValue: { summary: "false" },
                type: { summary: "boolean" }
            },
            control: "boolean"
        },
        tag: {
            name: "Tag",
            type: { name: "string", required: false },
            description: "The HTML element to render: `section`, `article`, `li`…",
            table: {
                category: "Component's",
                defaultValue: { summary: "div" },
                type: { summary: "string" }
            },
            control: "text"
        }
    },
    args: {
        elevation: "medium",
        glass: false,
        tag: "div"
    }
};

export const Primary: StoryObj<StoryArgs> = {
    render: (args: StoryArgs) => ({
        components: { ClayCard },
        setup: () => ({ args }),
        template: `
            <ClayCard :elevation="args.elevation"
                      :glass="args.glass"
                      :tag="args.tag"
                      style="margin: 2rem auto; max-width: 24rem;">
                <strong>A slab of clay</strong>
                <p style="margin: 0;">
                    Soft edges, one lamp above it and a bit of the primary bleeding through.
                </p>
            </ClayCard>
        `
    })
};

export const Elevations: StoryObj<StoryArgs> = {
    render: () => ({
        components: { ClayCard },
        setup: () => ({ elevations: ["sunk", "none", "low", "medium", "high"] }),
        template: `
            <div style="display: flex; flex-wrap: wrap; gap: 2rem; justify-content: center; padding: 2rem;">
                <ClayCard v-for="elevation in elevations"
                          :key="elevation"
                          :elevation="elevation">
                    {{ elevation }}
                </ClayCard>
            </div>
        `
    })
};

export const Glass: StoryObj<StoryArgs> = {
    args: { glass: true },
    render: (args: StoryArgs) => ({
        components: { ClayCard },
        setup: () => ({ args }),
        template: `
            <div style="background: linear-gradient(120deg, var(--clay-color-sun), var(--clay-color-coral) 35%,
                                                            var(--clay-color-lilac) 70%, var(--clay-color-mint));
                        padding: 3rem;">
                <ClayCard :elevation="args.elevation"
                          :glass="args.glass"
                          style="margin: 0 auto; max-width: 24rem;">
                    <strong>Frosted glass</strong>
                    <p style="margin: 0;">
                        Whatever is behind stays readable through it.
                    </p>
                </ClayCard>
            </div>
        `
    })
};

export default meta;
