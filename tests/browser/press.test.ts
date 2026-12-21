import { afterAll, describe, expect, it } from "vitest";

import { createBench, center, logs, press, settle } from "./harness";

const { available, close, mount } = await createBench();

afterAll(close);

describe.skipIf(!(available))("press", () =>
{
    const _pair = `
        <ClayButton id="a" @click="log('A')">Button A</ClayButton>
        <ClayButton id="b" @click="log('B')" style="margin-left: 80px">Button B</ClayButton>`;

    const _phone = { hasTouch: true, isMobile: true };
    const _isPressed = "[data-clay-pressed]";

    it.each(["Enter", "Space"])("lets go when the focus moves while %s is held", async (key) =>
    {
        const page = await mount(_pair);
        await page.focus("#a");
        await page.keyboard.down(key);
        await settle(page);
        expect(await press(page, "#a")).toBe(1);

        await page.keyboard.press("Tab");
        await page.keyboard.up(key);
        await settle(page);
        expect(await press(page, "#a")).toBe(0);
    });

    it("lets go when it disables itself on `Enter`", async () =>
    {
        const page = await mount(
            "<ClayButton id='a' :disabled='busy' @click='busy = true'>Save</ClayButton>",
            "{ busy: Vue.ref(false) }"
        );
        await page.focus("#a");
        await page.keyboard.press("Enter", { delay: 80 });
        await settle(page);

        expect(await page.isDisabled("#a")).toBe(true);
        expect(await press(page, "#a")).toBe(0);
    });

    it("lets go when `Enter` opens a dialog", async () =>
    {
        const page = await mount(`
            <ClayButton id="a" @click="$refs.d.showModal()">Open</ClayButton>
            <dialog ref="d"><button>OK</button></dialog>`);
        await page.focus("#a");
        await page.keyboard.press("Enter", { delay: 80 });
        await settle(page);

        expect(await press(page, "#a")).toBe(0);
    });

    it("lets go inside a `<KeepAlive>`", async () =>
    {
        const page = await mount(
            "<KeepAlive><ClayButton v-if='on' id='a' @click='on = false'>Next</ClayButton></KeepAlive>",
            "{ on: window.model = Vue.ref(true) }"
        );
        await page.focus("#a");
        await page.keyboard.press("Enter", { delay: 60 });
        await settle(page);
        await page.evaluate(() => { window.model.value = true; });
        await settle(page);

        expect(await press(page, "#a")).toBe(0);
    });

    it("looks pressed only while letting go would click", async () =>
    {
        const page = await mount(_pair);
        const [x, y] = await center(page, "#a");

        await page.mouse.move(x, y);
        await page.mouse.down();
        await settle(page);
        expect(await press(page, "#a")).toBe(1);

        await page.mouse.move(x, y + 150, { steps: 4 });
        await settle(page);
        expect(await press(page, "#a")).toBe(0);

        await page.mouse.move(x, y, { steps: 4 });
        await settle(page);
        expect(await press(page, "#a")).toBe(1);

        await page.mouse.up();
        expect(await logs(page)).toEqual(["A"]);

        await page.mouse.down();
        await page.mouse.move(...await center(page, "#b"), { steps: 4 });
        await settle(page);
        expect([await press(page, "#a"), await press(page, "#b")]).toEqual([0, 0]);

        await page.mouse.up();
        expect(await logs(page)).toEqual([]);
    });

    it("ignores the right button", async () =>
    {
        const page = await mount(_pair);
        await page.mouse.move(...await center(page, "#a"));
        await page.mouse.down({ button: "right" });
        await settle(page);

        expect(await press(page, "#a")).toBe(0);
    });

    it("keeps the fingers apart, and lets go at once when scrolling", async () =>
    {
        const page = await mount(`<div style="height: 3000px">${_pair}</div>`, "{}", _phone);
        const cdp = await page.context().newCDPSession(page);
        const touch = (type: "touchStart" | "touchMove" | "touchEnd", points: [number, number][]): Promise<unknown> =>
        {
            const touchPoints = points.map(([x, y], id) => ({ id, x, y }));

            return cdp.send("Input.dispatchTouchEvent", { touchPoints, type });
        };

        const a = await center(page, "#a");
        const b = await center(page, "#b");

        await touch("touchStart", [a]);
        await touch("touchStart", [a, b]);
        await settle(page);
        expect([await press(page, "#a"), await press(page, "#b")]).toEqual([1, 1]);

        // On the protocol's side, these are the points which were lifted.
        await touch("touchEnd", [a]);
        await settle(page);
        expect([await press(page, "#a"), await press(page, "#b")]).toEqual([0, 1]);

        await touch("touchEnd", []);
        await settle(page);

        await touch("touchStart", [a]);
        for (let i = 1; i <= 6; i += 1) { await touch("touchMove", [[a[0], a[1] - i * 12]]); }
        expect(await page.locator("#a").evaluate((el, pressed) => el.matches(pressed), _isPressed)).toBe(false);
    });

    it("squashes once per tap, however fast", async () =>
    {
        const page = await mount(_pair, "{}", _phone);
        await page.locator("#a").evaluate((el) =>
        {
            window.count = 0;

            const observer = new MutationObserver((records) =>
            {
                window.count += records.filter(({ oldValue }) => oldValue === null).length;
            });
            observer.observe(el, { attributeFilter: ["data-clay-pressed"], attributeOldValue: true });
        });

        const cdp = await page.context().newCDPSession(page);
        const [x, y] = await center(page, "#a");
        for (let i = 0; i < 6; i += 1)
        {
            await cdp.send("Input.dispatchTouchEvent", { touchPoints: [{ x, y }], type: "touchStart" });
            await page.waitForTimeout(50);
            await cdp.send("Input.dispatchTouchEvent", { touchPoints: [], type: "touchEnd" });
            await page.waitForTimeout(130);
        }

        expect((await logs(page)).length).toBe(6);
        expect(await page.evaluate(() => window.count)).toBe(6);
    });

    it("stays down for as long as the CSS says, whatever it says", async () =>
    {
        const page = await mount("<ClayButton id='a'>A</ClayButton>");
        const held = (spring: string): Promise<number> => page.evaluate(async (value) =>
        {
            const el = document.querySelector<HTMLElement>("#a")!;
            const init = { bubbles: true, button: 0, composed: true, pointerId: 1 };

            document.documentElement.style.setProperty("--clay-spring-press", value);

            // Nobody can press what hasn't been painted yet; and what has no style to
            //  start from doesn't have a transition to wait for either.
            for (let i = 0; i < 2; i += 1) { await new Promise(requestAnimationFrame); }

            el.dispatchEvent(new PointerEvent("pointerdown", init));
            const start = performance.now();
            el.dispatchEvent(new PointerEvent("pointerup", init));

            do { await new Promise(requestAnimationFrame); }
            while (el.matches("[data-clay-pressed]") && (performance.now() - start < 1500));

            const elapsed = performance.now() - start;
            await new Promise((resolve) => { setTimeout(resolve, 600); });

            return elapsed;

        }, spring);

        // Half of it, and never less than half of the fade.
        const springs = { "0ms linear": 45, "400ms linear": 200, "calc(2 * .3s) ease": 300 };
        for (const [value, expected] of Object.entries(springs))
        {
            const elapsed = await held(value);
            expect(elapsed, value).toBeGreaterThanOrEqual(expected - 10);
            expect(elapsed, value).toBeLessThan(expected + 80);
        }
    });

    it("shares one set of listeners, and removes it with the last button", async () =>
    {
        const page = await mount("<ClayButton v-for='i in 200' :key='i'>{{ i }}</ClayButton>");
        const cdp = await page.context().newCDPSession(page);
        const count = async (): Promise<number> =>
        {
            let total = 0;
            for (const expression of ["window", "document"])
            {
                const { result } = await cdp.send("Runtime.evaluate", { expression });
                const { listeners } = await cdp.send("DOMDebugger.getEventListeners", { objectId: result.objectId! });

                total += listeners.length;
            }

            return total;
        };

        expect(await count()).toBeLessThan(20);
        await page.evaluate(() => { window.app.unmount(); });
        expect(await count()).toBe(0);
    });
});
