import type { StorybookConfig } from "@storybook/vue3-vite";

const config: StorybookConfig = {
    addons: [
        "@storybook/addon-a11y",
        "@storybook/addon-docs"
    ],
    docs: { defaultName: "Documentation" },
    framework: "@storybook/vue3-vite",
    stories: [
        "../src/**/*.mdx",
        "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
    ],

    // What `vite.config.ts` says about building a library isn't Storybook's business.
    viteFinal: (options) =>
    {
        delete options.build?.lib;
        delete options.build?.rollupOptions?.external;

        return options;
    }
};

export default config;
