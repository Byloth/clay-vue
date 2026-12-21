import { renderToString } from "vue/server-renderer";
import * as Vue from "vue";

import "../../src/assets/scss/main.scss";

import { ClayButton, ClayCard, ClayInput, ClayTextarea } from "../../src/vue";

const components = { ClayButton, ClayCard, ClayInput, ClayTextarea };

Object.assign(window, {
    Vue: Vue,
    renderToString: (template: string): Promise<string> =>
        renderToString(Vue.createSSRApp({ components: components, render: Vue.compile(template) })),

    mount: (template: string, setup: () => object, hydrate = false): Vue.App =>
    {
        const options = { components: components, setup: setup, template: template };
        const app = hydrate ? Vue.createSSRApp(options) : Vue.createApp(options);

        app.mount("#app");

        return app;
    }
});
