import { afterAll, describe, expect, it } from "vitest";
import type { BrowserContextOptions, Page } from "playwright-core";

import { createBench, settle, stylesheet } from "./harness";

const { available, close, plain } = await createBench();
afterAll(close);

const _tones = ["primary", "neutral", "coral", "sun", "mint", "lilac", "rose", "success", "warning", "danger", "info"];

const open = (html: string, options: BrowserContextOptions = {}): Promise<Page> =>
    plain(`${stylesheet}${html}`, options);

/** The worst contrast between an ink and the pixels which are *actually* behind it, gloss included. */
const contrast = async (page: Page, selector: string, ink: string): Promise<Record<string, number>> =>
{
    await page.addStyleTag({
        content: `${selector}, ${selector} * { color: transparent !important; text-shadow: none !important; }`
    });
    const inks = await page.locator(selector).evaluateAll((elements, property) => elements.map((el) =>
        getComputedStyle(el).getPropertyValue(property)), ink);

    const screenshot = (await page.screenshot({ fullPage: true })).toString("base64");

    return await page.evaluate(async ({ colors, image, query }) =>
    {
        const img = new Image();
        img.src = `data:image/png;base64,${image}`;
        await img.decode();

        const context = new OffscreenCanvas(img.width, img.height).getContext("2d", { willReadFrequently: true })!;
        context.drawImage(img, 0, 0);

        const linear = (value: number): number =>
            (value <= 10.31 ? value / 3294.6 : ((value / 255 + 0.055) / 1.055) ** 2.4);
        const luminance = (data: Uint8ClampedArray, i = 0): number =>
            0.2126 * linear(data[i]) + 0.7152 * linear(data[i + 1]) + 0.0722 * linear(data[i + 2]);

        const swatch = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true })!;

        return Object.fromEntries([...document.querySelectorAll(query)].map((el, index) =>
        {
            const range = document.createRange();
            range.selectNodeContents(el);
            const { x, y, width, height } = range.getBoundingClientRect();
            const { data } = context.getImageData(x, y + scrollY + 4, width, height - 8);

            swatch.clearRect(0, 0, 1, 1);
            swatch.fillStyle = colors[index];
            swatch.fillRect(0, 0, 1, 1);
            const text = luminance(swatch.getImageData(0, 0, 1, 1).data);

            let worst = 21;
            for (let i = 0; i < data.length; i += 4)
            {
                const behind = luminance(data, i);
                worst = Math.min(worst, (Math.max(text, behind) + 0.05) / (Math.min(text, behind) + 0.05));
            }

            return [el.id, worst];
        }));

    }, { colors: inks, image: screenshot, query: selector });
};

describe.skipIf(!(available))("contrast", () =>
{
    const _buttons = _tones.map((tone) =>
        `<button class="clay-button clay-button--${tone}" id="${tone}"><span class="clay-button__label">Button</span>
         </button>`).join(" ");

    for (const theme of ["light", "dark"])
    {
        for (const state of ["rest", "pressed"])
        {
            it(`is 4.5:1 on every tone (${theme}, ${state})`, async () =>
            {
                const page = await open(`<body data-clay-theme="${theme}">${_buttons}`);
                if (state === "pressed")
                {
                    await page.locator("button").evaluateAll((buttons) =>
                        buttons.forEach((button) => button.setAttribute("data-clay-pressed", "")));
                }
                await settle(page);

                const contrasts = await contrast(page, "button", "--_clay-ink");
                for (const [tone, value] of Object.entries(contrasts))
                {
                    expect(value, tone).toBeGreaterThanOrEqual(4.5);
                }
                expect(Object.keys(contrasts)).toEqual(_tones);
            });
        }

        it(`is 4.5:1 for what's written on a surface (${theme})`, async () =>
        {
            const surfaces = ["", "clay-card", "clay-card clay-card--elevation-sunk"].map((classes, index) => `
                <div class="${classes}">
                    <span id="text-${index}" style="--ink: var(--clay-color-text)">Some text</span>
                    <span id="muted-${index}" style="--ink: var(--clay-color-muted)">Some text</span>
                    <span id="error-${index}" class="clay-field" style="--ink: var(--_clay-message)">Some text</span>
                </div>`).join("");
            const page = await open(`<body data-clay-theme="${theme}">${surfaces}`);

            // `var()` in a custom property is replaced, but colors aren't resolved: do it.
            await page.addStyleTag({
                content: "@property --ink { syntax: '<color>'; inherits: false; initial-value: red; }"
            });

            for (const [id, value] of Object.entries(await contrast(page, "span", "--ink")))
            {
                expect(value, id).toBeGreaterThanOrEqual(4.5);
            }
        });
    }
});

describe.skipIf(!(available))("pale colors", () =>
{
    it("keep their hue, instead of turning pink", async () =>
    {
        // All of them are cold: whatever comes out of them has more blue than red.
        const colors = ["#FAFCFF", "#F0F8FF", "#F1F5F9", "#E7F2FB", "#9CA3AF"];
        const page = await open(colors.map((color) => `
            <div data-clay-theme="light" style="--clay-color-primary: ${color};">
                <button class="clay-button" id="${color}">Button</button>
                <div class="clay-card" id="card-${color}">Card</div>
            </div>`).join(""));
        await settle(page);

        const warm = await page.evaluate(() =>
        {
            const brush = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true })!;
            const isWarm = (color: string): boolean =>
            {
                brush.fillStyle = color;
                brush.fillRect(0, 0, 1, 1);
                const [red, , blue] = brush.getImageData(0, 0, 1, 1).data;

                return (red > blue);
            };

            return [...document.querySelectorAll(".clay-button, .clay-card")].flatMap((element) =>
            {
                const styles = getComputedStyle(element);

                const wrong = ["ink", "fill", "deep", "cast", "wall"]
                    .filter((name) => isWarm(styles.getPropertyValue(`--_clay-${name}`)));

                // The focus ring is the opposite hue instead: the only warm one.
                if (!(isWarm(styles.getPropertyValue("--_clay-ring")))) { wrong.push("ring"); }

                return wrong.map((name) => `${element.id} ${name}`);
            });
        });

        expect(warm).toEqual([]);
    });
});

describe.skipIf(!(available))("lighting up at night", () =>
{
    it("never lets the label melt into the button on the way", async () =>
    {
        const buttons = _tones.map((tone) => `<button class="clay-button clay-button--${tone}">${tone}</button>`);
        const page = await open(`<body data-clay-theme="dark">${buttons.join("")}`);

        const worst = await page.evaluate(async () =>
        {
            const context = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true })!;
            const luminance = (color: string): number =>
            {
                context.fillStyle = color;
                context.fillRect(0, 0, 1, 1);

                const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((value) =>
                    (value <= 10.31 ? value / 3294.6 : ((value / 255 + 0.055) / 1.055) ** 2.4));

                return 0.2126 * r + 0.7152 * g + 0.0722 * b;
            };

            let min = 21;
            for (const el of document.querySelectorAll("button"))
            {
                const style = getComputedStyle(el);

                el.setAttribute("data-clay-pressed", "");
                for (const animation of el.getAnimations()) { animation.pause(); }

                // Step by step, or a slow machine would skip the frames that matter.
                for (let time = 0; time <= 90; time += 3)
                {
                    for (const animation of el.getAnimations()) { animation.currentTime = time; }

                    const one = luminance(style.color);
                    const other = luminance(style.getPropertyValue("--_clay-fill"));
                    min = Math.min(min, (Math.max(one, other) + 0.05) / (Math.min(one, other) + 0.05));
                }
            }

            return min;
        });

        expect(worst).toBeGreaterThanOrEqual(4);
    });
});

describe.skipIf(!(available))("outlines", () =>
{
    for (const theme of ["light", "dark"])
    {
        it(`stand out 3:1 from whatever they're on (${theme})`, async () =>
        {
            const buttons = _tones.map((tone) => `<button class="clay-button clay-button--${tone}">${tone}</button>`);
            const page = await open(`<body data-clay-theme="${theme}">${buttons.join("")}`);

            const contrasts = await page.evaluate(() =>
            {
                const context = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true })!;
                const luminance = (color: string): number =>
                {
                    context.fillStyle = color;
                    context.fillRect(0, 0, 1, 1);

                    const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((value) =>
                        (value <= 10.31 ? value / 3294.6 : ((value / 255 + 0.055) / 1.055) ** 2.4));

                    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
                };
                const ratio = (one: string, other: string): number =>
                {
                    const [dark, light] = [luminance(one), luminance(other)].sort((a, b) => a - b);

                    return (light + 0.05) / (dark + 0.05);
                };

                // Custom properties aren't resolved to a color: a real one is.
                const probe = document.body.appendChild(document.createElement("i"));
                const color = (name: string): string =>
                {
                    probe.style.color = `var(--clay-color-${name})`;

                    return getComputedStyle(probe).color;
                };

                const surfaces = ["ground", "surface", "well"].map((name): [string, string] => [name, color(name)]);
                const outlines = [...document.querySelectorAll("button")].map((el): [string, string] =>
                    [`ring of ${el.textContent}`, getComputedStyle(el).outlineColor]);

                return [["edge", color("edge")], ...outlines].flatMap(([outline, one]) =>
                    surfaces.map(([surface, other]): [string, number] =>
                        [`${outline} on ${surface}`, ratio(one, other)]));
            });

            for (const [name, value] of contrasts) { expect(value, name).toBeGreaterThanOrEqual(3); }
            expect(contrasts.length).toBe(36);
        });

        it(`are as strong as the text for those who want more contrast (${theme})`, async () =>
        {
            const page = await open(`
                <body data-clay-theme="${theme}">
                <button class="clay-button clay-button--neutral">Button</button>
                <div class="clay-card">Card</div>
                <p style="outline: 1px solid var(--clay-color-edge);">What fields are outlined with</p>`,
            { contrast: "more" });

            const lightness = await page.evaluate(() =>
            {
                const brush = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true })!;
                const [button, card, field] = ["button", ".clay-card", "p"].map((query) =>
                    document.querySelector(query)!);

                return [
                    getComputedStyle(button, "::before").borderTopColor,
                    getComputedStyle(card).outlineColor,
                    getComputedStyle(field).outlineColor

                ].map((color) =>
                {
                    brush.clearRect(0, 0, 1, 1);
                    brush.fillStyle = color;
                    brush.fillRect(0, 0, 1, 1);
                    const [red, green, blue, alpha] = brush.getImageData(0, 0, 1, 1).data;

                    return (alpha === 255) ? (red + green + blue) / 3 : NaN;
                });
            });

            for (const value of lightness)
            {
                if (theme === "light") { expect(value).toBeLessThan(60); }
                else { expect(value).toBeGreaterThan(220); }
            }
        });
    }
});

describe.skipIf(!(available))("themes", () =>
{
    const _night = (page: Page, selector: string): Promise<string> => page.locator(selector).evaluate((el) =>
        getComputedStyle(el).getPropertyValue("--clay-theme-night"));

    it("follow the system", async () =>
    {
        const page = await open("<button class='clay-button'>A</button>", { colorScheme: "dark" });

        expect(await _night(page, "button")).toBe("1");
    });

    it("can be forced on the page, and nested", async () =>
    {
        const page = await open(`
            <body data-clay-theme="light">
                <div class="clay-card" id="a">A</div>
                <div data-clay-theme="dark"><div class="clay-card" id="b">B</div></div>`, { colorScheme: "dark" });

        const color = (id: string): Promise<string> => page.locator(id).evaluate((el) => getComputedStyle(el).color);
        const lightness = async (id: string): Promise<number> => Number(/oklab\(([\d.]+)/.exec(await color(id))![1]);

        expect(await _night(page, "#a")).toBe("0");
        expect(await _night(page, "#b")).toBe("1");
        expect(await lightness("#a")).toBeLessThan(0.4);
        expect(await lightness("#b")).toBeGreaterThan(0.9);
    });

    it("leave the page alone unless asked to", async () =>
    {
        const page = await open("<button class='clay-button'>A</button>");

        expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
    });

    it("reach the button from any wrapper", async () =>
    {
        const page = await open(`
            <button class="clay-button" id="a">A</button>
            <div style="--clay-button-tone: #FF0000"><button class="clay-button" id="b">B</button></div>
            <div data-clay-theme style="--clay-color-primary: #FF0000">
                <button class="clay-button" id="c">C</button>
            </div>`);
        const fill = (id: string): Promise<string> => page.locator(id).evaluate((el) =>
            getComputedStyle(el).getPropertyValue("--_clay-fill"));

        expect(await fill("#b")).not.toBe(await fill("#a"));
        expect(await fill("#c")).toBe(await fill("#b"));
    });
});

describe.skipIf(!(available))("preferences", () =>
{
    it("keep still those who asked for less motion", async () =>
    {
        const page = await open("<button class='clay-button'>A</button>", { reducedMotion: "reduce" });
        await page.hover("button");
        await settle(page);

        const [grow, lift, glow] = await page.locator("button").evaluate((el) =>
            ["grow-x", "lift", "glow"].map((name) => getComputedStyle(el).getPropertyValue(`--_clay-state-${name}`)));

        expect([grow, lift, glow]).toEqual(["0px", "0px", "1"]);
    });

    it("leave a clear outline and a focus ring in forced colors", async () =>
    {
        const page = await open(`
            <button class="clay-button">A</button>
            <div class="clay-field"><div class="clay-field__well"><input class="clay-field__control"></div></div>
            <div class="clay-card">C</div>`, { forcedColors: "active" });

        const outlines = await page.evaluate(() => [
            getComputedStyle(document.querySelector("button")!, "::before").borderTopStyle,
            getComputedStyle(document.querySelector(".clay-field__well")!).borderTopStyle,
            getComputedStyle(document.querySelector(".clay-card")!).outlineStyle
        ]);
        expect(outlines).toEqual(["solid", "solid", "solid"]);

        for (const selector of ["button", ".clay-field__well"])
        {
            await page.keyboard.press("Tab");
            await settle(page);

            const width = await page.locator(selector).evaluate((el) => parseFloat(getComputedStyle(el).outlineWidth));
            expect(width, selector).toBeGreaterThanOrEqual(2);
        }
    });
});

describe.skipIf(!(available))("cascade", () =>
{
    it("always lets the page win, without `!important`", async () =>
    {
        const page = await open(`
            <style>button { border-radius: 3px; } .clay-card { padding: 5px; }</style>
            <button class="clay-button">A</button><div class="clay-card">B</div>`);

        expect(await page.evaluate(() => [
            getComputedStyle(document.querySelector("button")!).borderTopLeftRadius,
            getComputedStyle(document.querySelector(".clay-card")!).paddingTop
        ])).toEqual(["3px", "5px"]);
    });

    it("puts no margin around the components", async () =>
    {
        const page = await open(`
            <button class="clay-button">A</button><div class="clay-card">B</div><div class="clay-field">C</div>`);
        const margins = await page.locator("[class^=clay-]").evaluateAll((elements) =>
            elements.map((el) => getComputedStyle(el).margin));

        expect(margins).toEqual(["0px", "0px", "0px"]);
    });
});

describe.skipIf(!(available))("bundlers", () =>
{
    it("don't take anything away from the stylesheet", async () =>
    {
        const _markup = `
            <button class="clay-button">A</button><button class="clay-button" data-clay-pressed>B</button>
            <div class="clay-card">C</div><div class="clay-card clay-card--glass">D</div>
            <div class="clay-field"><div class="clay-field__well"><input class="clay-field__control"></div></div>`;

        const look = async (filename: string): Promise<string[][]> =>
        {
            const page = await plain(`<link rel="stylesheet" href="${filename}">${_markup}`);
            await settle(page);

            return page.locator("[class^=clay-]").evaluateAll((elements) => elements.flatMap((el) =>
                [null, "::before", "::after"].map((pseudo) =>
                {
                    const { backgroundImage, backdropFilter, boxShadow } = getComputedStyle(el, pseudo);

                    // Numbers may be rounded differently: what matters is that nothing disappears.
                    return [backgroundImage, backdropFilter, boxShadow]
                        .map((value) => value.replace(/-?[\d.]+(e-\d+)?/g, "#"));
                })));
        };

        expect(await look("fixture.css")).toEqual(await look("clay-vue.css"));
    });
});
