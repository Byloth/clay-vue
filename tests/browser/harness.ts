import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import Vue from "@vitejs/plugin-vue";
import { chromium } from "playwright-core";
import type { Browser, BrowserContextOptions, Page } from "playwright-core";
import type { App, Ref } from "vue";
import { build } from "vite";

declare global
{
    interface Window
    {
        /** From `fixture.ts`. */
        mount: (template: string, setup: () => object, hydrate?: boolean) => App;

        renderToString: (template: string) => Promise<string>;

        app: App;
        logs: string[];
        count: number;
        model: Ref<unknown>;
    }
}

const _root = fileURLToPath(new URL("../..", import.meta.url));
const _executable = process.env.CLAY_CHROMIUM;

/** Set `CLAY_CHROMIUM` to an executable, or have Chrome installed (GitHub's runners do). */
async function launch(): Promise<Browser | null>
{
    try
    {
        return await chromium.launch((_executable) ? { executablePath: _executable } : { channel: "chrome" });
    }
    catch (error)
    {
        // Skipping is a courtesy to whoever has no browser at hand, never to the CI.
        if (process.env.CI) { throw error; }

        // eslint-disable-next-line no-console
        console.warn("No browser found: skipping its tests. Set `CLAY_CHROMIUM` to run them.");

        return null;
    }
}

/** Builds the Vue fixture and lays out the pages the tests open. */
async function prepare(): Promise<{ dispose: () => void, open: (html: string) => string, vue: string }>
{
    const directory = mkdtempSync(join(tmpdir(), "clay-vue-"));

    await build({
        build: {
            // What a consumer's bundler does to our stylesheet.
            cssMinify: "lightningcss",
            emptyOutDir: true,
            lib: {
                cssFileName: "fixture",
                entry: join(_root, "tests/browser/fixture.ts"),
                fileName: () => "fixture.js",
                formats: ["iife"],
                name: "Fixture"
            },
            minify: false,
            outDir: directory
        },
        configFile: false,
        define: {
            "__VUE_OPTIONS_API__": "true",
            "__VUE_PROD_DEVTOOLS__": "false",
            "__VUE_PROD_HYDRATION_MISMATCH_DETAILS__": "true",
            "process.env.NODE_ENV": JSON.stringify("development")
        },
        logLevel: "silent",
        plugins: [Vue()],
        resolve: {
            alias: [
                { find: "@", replacement: join(_root, "src") },
                { find: /^vue$/, replacement: "vue/dist/vue.esm-bundler.js" }
            ]
        },
        root: _root
    });

    const _css = join(_root, "dist/clay-vue.css");
    const _js = join(_root, "dist/clay-vue.global.js");
    if (!(existsSync(_css)) || !(existsSync(_js))) { throw new Error("Run `pnpm build:core` first."); }

    writeFileSync(join(directory, "clay-vue.css"), readFileSync(_css));
    writeFileSync(join(directory, "clay-vue.global.js"), readFileSync(_js));

    let _pages = 0;
    const open = (html: string): string =>
    {
        _pages += 1;

        const filename = join(directory, `page-${_pages}.html`);
        const head = "<!doctype html><meta charset=\"utf-8\"><style>body { margin: 0; font-size: 16px; }</style>";

        writeFileSync(filename, `${head}${html}`);

        return pathToFileURL(filename).href;
    };

    return {
        dispose: (): void => rmSync(directory, { recursive: true }),
        open: open,
        vue: open("<link rel='stylesheet' href='fixture.css'><div id='app'></div><script src='fixture.js'></script>")
    };
}

async function newPage(browser: Browser, url: string, options: BrowserContextOptions = {}): Promise<Page>
{
    const context = await browser.newContext({ viewport: { height: 600, width: 800 }, ...options });
    const page = await context.newPage();

    page.on("pageerror", (error) => { throw error; });
    await page.goto(url);

    return page;
}

export const stylesheet = "<link rel='stylesheet' href='clay-vue.css'>";
export const script = "<script src='clay-vue.global.js'></script>";

interface Bench
{
    /** No browser, no tests. */
    available: boolean;

    /** Mounts a template; what it passes to `log("…")` is given back by `logs()`. */
    mount: (template: string, setup?: string, options?: BrowserContextOptions) => Promise<Page>;

    /** Opens a page of plain HTML, with nothing in it but what's given. */
    plain: (html: string, options?: BrowserContextOptions) => Promise<Page>;

    close: () => Promise<void>;
}

/** A browser with one page at a time in it. */
export async function createBench(): Promise<Bench>
{
    const browser = await launch();
    const pages = await prepare();

    let _page: Page | null = null;
    const _open = async (url: string, options: BrowserContextOptions): Promise<Page> =>
    {
        await _page?.context().close();
        _page = await newPage(browser!, url, options);

        return _page;
    };

    return {
        available: browser !== null,

        mount: async (template, setup = "{}", options = {}) =>
        {
            const page = await _open(pages.vue, options);
            await page.evaluate(([html, code]) =>
            {
                window.logs = [];
                window.app = window.mount(html, () => ({
                    log: (entry: string): number => window.logs.push(entry),
                    ...new Function(`return ${code}`)()
                }));

            }, [`<div style="padding: 60px">${template}</div>`, setup]);

            return page;
        },
        plain: (html, options = {}) => _open(pages.open(html), options),

        close: async () =>
        {
            await browser?.close();
            pages.dispose();
        }
    };
}

export const logs = (page: Page): Promise<string[]> => page.evaluate(() => window.logs.splice(0));

/** How far a button *looks* pressed, from 0 to 1. */
export const press = (page: Page, selector: string): Promise<number> => page.evaluate((query) =>
{
    const el = document.querySelector(query)!;

    return Number(getComputedStyle(el).getPropertyValue("--_clay-state-press"));

}, selector);

export const center = async (page: Page, selector: string): Promise<[number, number]> =>
{
    const { x, y, width, height } = (await page.locator(selector).boundingBox())!;

    return [x + width / 2, y + height / 2];
};

/** Longer than any transition of the library, the release included. */
export const settle = (page: Page): Promise<void> => page.waitForTimeout(550);
