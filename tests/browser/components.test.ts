import { afterAll, describe, expect, it } from "vitest";

import { createBench, center, logs, press, settle } from "./harness";

const { available, close, mount } = await createBench();

afterAll(close);

describe.skipIf(!(available))("target", () =>
{
    it("never flickers under a still pointer on its bottom edge", async () =>
    {
        const page = await mount(`<ClayButton id="a">Click me!</ClayButton>`);
        const { x, y, width, height } = (await page.locator("#a").boundingBox())!;
        await page.locator("#a").evaluate((el) =>
        {
            window.count = 0;

            el.addEventListener("pointerenter", () => { window.count += 1; });
            el.addEventListener("pointerleave", () => { window.count += 1; });
        });

        await page.mouse.move(x + width / 2, y + height - 0.5);
        await page.waitForTimeout(1500);

        expect(await page.evaluate(() => window.count)).toBe(1);
    });

    it("never runs away from under the pointer", async () =>
    {
        const page = await mount("<ClayButton id='a' size='large' @click='log(`A`)'>Click me!</ClayButton>");
        const { x, y, width, height } = (await page.locator("#a").boundingBox())!;

        for (const dy of [0.5, 1.5, 3, height - 1.5, height - 0.5])
        {
            await page.mouse.move(5, 5);
            await settle(page);
            await page.mouse.move(x + width / 2, y + dy);
            await settle(page);
            await page.mouse.down();
            await settle(page);
            await page.mouse.up();

            expect(await logs(page), `${dy}px from the top`).toEqual(["A"]);
        }
    });

    it("swallows the clicks while disabled", async () =>
    {
        const page = await mount(`
            <div @click="log('behind')"><ClayButton id="a" disabled @click="log('A')">Off</ClayButton></div>`);
        await page.mouse.click(...await center(page, "#a"));

        expect(await logs(page)).toEqual([]);
    });
});

describe.skipIf(!(available))("Vue API", () =>
{
    it("only submits a form when asked to", async () =>
    {
        const page = await mount(`
            <form @submit.prevent="log('submit')">
                <ClayButton id="a">Cancel</ClayButton><ClayButton id="b" type="submit">Save</ClayButton>
            </form>`);

        await page.click("#a");
        expect(await logs(page)).toEqual([]);
        await page.click("#b");
        expect(await logs(page)).toEqual(["submit"]);
    });

    it("ignores clicks while loading, but keeps the focus", async () =>
    {
        const page = await mount(`
            <form @submit.prevent="log('submit')">
                <ClayButton id="a" type="submit" :loading="busy" @click="log('click'); busy = true">Save</ClayButton>
            </form>`, "{ busy: Vue.ref(false) }");

        await page.focus("#a");
        await page.keyboard.press("Enter");
        await page.keyboard.press("Enter");
        await page.keyboard.press("Space");

        expect(await logs(page)).toEqual(["click", "submit"]);
        expect(await page.evaluate(() => document.activeElement!.id)).toBe("a");
        expect(await page.getAttribute("#a", "aria-busy")).toBe("true");
    });

    it("is a toggle when bound to `v-model:pressed`", async () =>
    {
        const page = await mount(`
            <ClayButton id="a" v-model:pressed="on">Mute</ClayButton>
            <ClayButton id="b">Plain</ClayButton>`, "{ on: Vue.ref(false) }");

        expect(await page.getAttribute("#a", "aria-pressed")).toBe("false");
        expect(await page.getAttribute("#b", "aria-pressed")).toBe(null);

        await page.click("#a");
        await page.mouse.move(5, 5);
        await settle(page);
        expect(await page.getAttribute("#a", "aria-pressed")).toBe("true");
        expect(await press(page, "#a")).toBe(1);
    });

    it("renders links", async () =>
    {
        const page = await mount(`
            <ClayButton id="a" href="#there">Go</ClayButton>
            <ClayButton id="b" href="#nowhere" disabled>No</ClayButton>`);

        expect(await page.evaluate(() => document.querySelector("#a")!.outerHTML)).toMatch(/^<a [^>]*href="#there"/);

        await page.click("#a");
        await page.mouse.click(...await center(page, "#b"));
        expect(new URL(page.url()).hash).toBe("#there");
    });

    it("renders someone else's link, and holds it back while loading", async () =>
    {
        const page = await mount(
            "<ClayButton id='a' :as='Link' to='there' :loading='busy' @click='log(`click`)'>Go</ClayButton>",
            `{
                busy: window.model = Vue.ref(false),
                Link: Vue.markRaw({
                    props: ["to"],
                    setup: (props, { slots }) => () => Vue.h("a", {
                        href: "#" + props.to,
                        onClick: (event) => { event.preventDefault(); window.logs.push("navigate"); }
                    }, slots.default())
                })
            }`
        );

        expect(await page.getAttribute("#a", "href")).toBe("#there");
        await page.click("#a");
        expect(await logs(page)).toEqual(["navigate", "click"]);

        await page.evaluate(() => { window.model.value = true; });
        await page.mouse.click(...await center(page, "#a"));
        expect(await logs(page)).toEqual([]);
    });

    it("exposes `focus()`", async () =>
    {
        const page = await mount(`
            <ClayButton id="a" ref="b">A</ClayButton>
            <button id="f" @click="$refs.b.focus()">f</button>`);

        await page.click("#f");
        expect(await page.evaluate(() => document.activeElement!.id)).toBe("a");
    });
});

describe.skipIf(!(available))("fields", () =>
{
    it("ties the control to its label, hint and error", async () =>
    {
        const page = await mount(`
            <ClayInput label="Email" hint="Never shared" error="Not an email" type="email" class="mine" required />
            <ClayTextarea id="notes" label="Notes" />`);

        await page.click("text=Email");
        const field = await page.evaluate(() =>
        {
            const el = document.activeElement as HTMLInputElement;
            const describedBy = el.getAttribute("aria-describedby")!.split(" ");

            return {
                described: describedBy.map((id) => document.getElementById(id)!.textContent.trim()),
                fontSize: getComputedStyle(el).fontSize,
                invalid: el.ariaInvalid,
                label: el.labels![0].textContent,
                outer: el.closest(".mine") !== null,
                required: el.required,
                type: el.type
            };
        });

        expect(field).toEqual({
            described: ["Not an email", "Never shared"],
            fontSize: "16px",
            invalid: "true",
            label: "Email",
            outer: true,
            required: true,
            type: "email"
        });

        await page.click("text=Notes");
        expect(await page.evaluate(() => document.activeElement!.id)).toBe("notes");
    });

    it("honours the modifiers of `v-model`", async () =>
    {
        const page = await mount(
            "<ClayInput v-model.number='n' label='N' type='number' />",
            "{ n: window.model = Vue.ref(1) }"
        );
        await page.fill("input", "42");

        expect(await page.evaluate(() => window.model.value)).toBe(42);
    });
});

describe.skipIf(!(available))("server-side rendering", () =>
{
    it("hydrates without a single mismatch", async () =>
    {
        const page = await mount("");
        const warnings: string[] = [];
        page.on("console", (message) => { warnings.push(message.text()); });

        const template = `
            <ClayCard glass elevation="low">
                <ClayButton size="small" tone="danger" type="submit">Save</ClayButton>
                <ClayButton :pressed="true" loading>Mute</ClayButton>
                <ClayButton href="#a" disabled>Go</ClayButton>
                <ClayInput label="Email" hint="Never shared" />
                <ClayTextarea label="Notes" />
            </ClayCard>`;

        await page.evaluate(async (html) =>
        {
            window.app.unmount();

            document.querySelector("#app")!.innerHTML = await window.renderToString(html);
            window.app = window.mount(html, () => ({ }), true);

        }, template);

        expect(warnings).toEqual([]);
        expect(await page.locator(".clay-button").count()).toBe(3);
    });
});
