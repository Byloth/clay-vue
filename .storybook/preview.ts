import type { Preview } from "@storybook/vue3-vite";

import "@/assets/scss/main.scss";

// The page around the stories, so that a card has something to rest on.
import "./preview.scss";
import "./vendors/_index.scss";

const _prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
const _defaultTheme = (_prefersDark) ? "dark" : "light";

const _setTheme = (theme: string): void =>
{
    document.documentElement.dataset.clayTheme = theme;

    // The frame around the preview belongs to Storybook: if it's on another origin
    //  (an embedded story, for instance) it can't be reached, and that's fine.
    try
    {
        const wrapper = window.parent.document.querySelector<HTMLElement>("#storybook-preview-wrapper");
        if (wrapper) { wrapper.style.colorScheme = theme; }
    }
    catch { /* …nothing to do. */ }
};

const preview: Preview = {
    initialGlobals: { theme: _defaultTheme },

    decorators: [(Story, { globals }) =>
    {
        _setTheme(globals.theme);

        return Story();
    }],

    globalTypes: {
        theme: {
            name: "Theme",
            description: "The theme used to display the whole UI",
            toolbar: {
                title: "Theme",
                items: [
                    { icon: "sun", value: "light", title: "Light", right: (_prefersDark) ? undefined : "(default)" },
                    { icon: "moon", value: "dark", title: "Dark", right: (_prefersDark) ? "(default)" : undefined }
                ],
                dynamicTitle: true
            }
        }
    },

    parameters: {
        backgrounds: { disable: true },
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/i
            }
        }
    },

    tags: ["autodocs"]
};

export default preview;
