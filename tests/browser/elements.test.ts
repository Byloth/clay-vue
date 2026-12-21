import { readFileSync } from "node:fs";

import { afterAll, describe, expect, it } from "vitest";
import type { Page } from "playwright-core";

import { createBench, script, settle, stylesheet } from "./harness";

const { available, close, plain } = await createBench();

afterAll(close);

describe.skipIf(!(available))("framework-agnostic", () =>
{
    const _form = `
        <form action="?" style="padding: 60px">
            <input name="q" value="1">
            <clay-button tone="danger" size="large">
                <button id="a" name="act" value="go">Save</button>
            </clay-button>
        </form>`;

    it("works exactly as the README says", async () =>
    {
        const [, snippet] = /```html\n([\s\S]*?)```/.exec(readFileSync("README.md", "utf-8"))!;
        const page = await plain(snippet
            .replace("https://unpkg.com/@byloth/clay-vue@next/dist/clay-vue.css", "clay-vue.css")
            .replace("https://unpkg.com/@byloth/clay-vue@next", "clay-vue.global.js"));

        const button = page.locator("clay-card > clay-button > button");

        expect(await button.innerText()).toBe("Click me!");
        expect(await button.evaluate((el) => getComputedStyle(el, "::before").boxShadow)).not.toBe("none");
        expect(await page.evaluate(() => customElements.get("clay-button") !== undefined)).toBe(true);
        expect(await page.content()).not.toContain("unpkg.com");
    });

    it("never touches its children, so any framework can re-render them", async () =>
    {
        const page = await plain(`${stylesheet}<div id="root">${_form}</div>`);
        const before = await page.locator("clay-button").innerHTML();

        await page.addScriptTag({ path: "dist/clay-vue.global.js" });
        expect(await page.evaluate(() => customElements.get("clay-button") !== undefined)).toBe(true);

        expect(await page.locator("clay-button").innerHTML()).toBe(before);
    });

    it("looks complete, submits and squashes without JavaScript", async () =>
    {
        const page = await plain(`${stylesheet}${script}${_form}`, { javaScriptEnabled: false });
        const fill = await page.locator("#a").evaluate((el) => getComputedStyle(el, "::before").backgroundImage);
        expect(fill).toContain("gradient");

        await page.click("#a");
        await page.waitForURL(/act=go/);
        expect(page.url()).toContain("q=1&act=go");
    });

    // How far a click sinks the button: 1 is the bottom of its hole.
    const _peak = async (page: Page, duration: number): Promise<number> =>
    {
        await page.hover("#a");
        await settle(page);

        const peak = page.locator("#a").evaluate((el) => new Promise<number>((resolve) =>
        {
            const style = getComputedStyle(el);
            const travel = 0.2 * parseFloat(style.fontSize);
            const start = performance.now();

            let max = 0;
            const tick = (): void =>
            {
                max = Math.max(max, parseFloat(style.getPropertyValue("--_clay-state-sink")) / travel);
                if (performance.now() - start < 700) { requestAnimationFrame(tick); }
                else { resolve(max); }
            };
            tick();
        }));

        await page.waitForTimeout(80);
        await page.mouse.down();
        await page.waitForTimeout(duration);
        await page.mouse.up();

        return peak;
    };
    const _single = "<div style='padding: 60px'><button id='a' class='clay-button'>Click me!</button></div>";

    it("sinks on an ordinary click even without the enhancements", async () =>
    {
        const page = await plain(`${stylesheet}${_single}`);

        expect(await _peak(page, 90)).toBeGreaterThan(0.7);
    });

    it("sinks all the way on the quickest click with them", async () =>
    {
        const page = await plain(`${stylesheet}${script}${_single}`);

        expect(await _peak(page, 5)).toBeGreaterThan(0.85);
    });

    it("can be registered with another prefix, and look the same", async () =>
    {
        const page = await plain(`
            ${stylesheet}${script}
            <acme-card elevation="high"><acme-button tone="coral"><button id="a">A</button></acme-button></acme-card>
            <clay-card elevation="high"><clay-button tone="coral"><button id="b">A</button></clay-button></clay-card>
            <script>ClayVue.defineClay({ prefix: "acme" });</script>`);

        const look = (id: string, card: string): Promise<string[]> => page.evaluate(([button, element]) => [
            getComputedStyle(document.getElementById(button)!, "::before").boxShadow,
            getComputedStyle(document.querySelector(element)!).boxShadow

        ], [id, card]);

        expect(await look("a", "acme-card")).toEqual(await look("b", "clay-card"));
        expect((await look("a", "acme-card"))[1]).not.toBe("none");
    });

    it("reflects its properties, and drops the empty ones", async () =>
    {
        const page = await plain(`${script}<clay-button><button>A</button></clay-button>`);
        const html = await page.locator("clay-button").evaluate((el) =>
        {
            const button = el as HTMLElement & Record<string, unknown>;

            button.tone = "coral";
            button.block = true;
            button.size = "large";
            button.size = undefined;

            return (button.cloneNode() as HTMLElement).outerHTML;
        });

        expect(html).toBe("<clay-button tone=\"coral\" block=\"\"></clay-button>");
    });
});
