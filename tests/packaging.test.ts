import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";

import { publint } from "publint";
import { compileString } from "sass";
import { describe, expect, it } from "vitest";

const _root = fileURLToPath(new URL("..", import.meta.url));
const _dist = join(_root, "dist");

const _require = createRequire(import.meta.url);
const _read = (filename: string): string => readFileSync(join(_dist, filename), "utf-8");
const _import = (filename: string): Promise<Record<string, unknown>> =>
    import(pathToFileURL(join(_dist, filename)).href);

const _compile = (source: string): string => compileString(source, { loadPaths: [join(_root, "src/assets")] }).css;

describe("stylesheet", () =>
{
    const css = _read("clay-vue.css");

    it("fixes the order of the layers before anything else", () =>
    {
        expect(css.replace(/^\uFEFF?(@charset [^;]+;)?/, ""))
            .toMatch(/^@layer clay\.theme, ?clay\.base, ?clay\.components, ?clay\.templates;/);
    });

    it("dresses the stable components", () =>
    {
        for (const name of ["clay-button", "clay-card", "clay-field"]) { expect(css).toContain(`.${name}`); }
    });

    it("never defines a custom property out of its namespace", () =>
    {
        const properties = [...css.matchAll(/(?<=[{;\s])(--[\w-]+)(?=\s*:)/g)].map(([name]) => name);

        expect(properties.length).toBeGreaterThan(50);
        expect(properties.filter((name) => !(/^--_?clay-/.test(name)))).toEqual([]);
    });

    it("never uses a custom property nobody defines", () =>
    {
        const defined = new Set([...css.matchAll(/(--[\w-]+)(?=\s*:)|(?<=@property )(--[\w-]+)/g)]
            .map(([name]) => name));
        const used = new Set([...css.matchAll(/var\((--[\w-]+)\)/g)].map(([, name]) => name));

        expect([...used].filter((name) => !(defined.has(name)))).toEqual([]);
    });

    it("never leaks what only the documentation needs", () =>
    {
        for (const leak of ["googleapis", "fa-solid", "login-form"]) { expect(css).not.toContain(leak); }
    });

    it("weighs less than 9 KB, compressed", () => expect(gzipSync(css).length).toBeLessThan(9_000));
});

describe("Sass sources", () =>
{
    it("take a shape by name, and a primary", () =>
    {
        const css = _compile("@use 'scss' with ($clay-shape: 'pillow', $clay-color-primary: #FF69B4);");

        expect(css).toContain("--clay-shape-button: 1.75em / 50%");
        expect(css.toLowerCase()).toContain("--clay-color-primary: #ff69b4");
        expect(css).toContain(".clay-button");
    });

    it("take a shape of your own", () =>
    {
        const css = _compile(`
            @use "scss" with ($clay-shape: (corner: bevel, button: 1px, field: 2px, check: 3px, card: 4px));`);

        expect(css).toContain("--clay-shape-corner: bevel");
    });

    it("explain what's wrong", () =>
    {
        expect(() => _compile("@use 'scss' with ($clay-shape: 'cube');")).toThrow(/Unknown shape preset `cube`/);
        expect(() => _compile("@use 'scss' with ($clay-light-angle: 90);")).toThrow(/must be an angle/);
        expect(() => _compile("@use 'scss' with ($clay-shape: (corner: round));")).toThrow(/missing the `button` key/);
    });

    it("let you build something of your own with the same clay", () =>
    {
        const css = _compile(`
            @use "scss/mixins";
            .badge { @include mixins.clay-light; @include mixins.clay-paint(var(--clay-color-mint)); }`);

        expect(css).toContain("--_clay-fill:");
        expect(css).not.toContain(".clay-button");
    });
});

describe("scripts", () =>
{
    it("can be loaded where there's no DOM, `require()` included", async () =>
    {
        for (const name of ["index", "elements", "vue"])
        {
            const exports = Object.keys(await _import(`${name}.js`)).sort();

            expect(exports.length, name).toBeGreaterThan(0);
            expect(Object.keys(_require(join(_dist, `${name}.js`))).sort(), name).toEqual(exports);
        }
    });

    it("do nothing until asked to, if they're only the elements", () =>
    {
        expect(_read("elements.js")).not.toMatch(/^\s*(defineClay|\w+)\(\);?$/m);
    });

    it("export what the documentation says", async () =>
    {
        expect(Object.keys(await _import("index.js")).sort())
            .toEqual(["ClayButtonElement", "ClayCardElement", "defineClay", "enhance"]);
        expect(Object.keys(await _import("vue.js")).sort())
            .toEqual(["ClayButton", "ClayCard", "ClayInput", "ClayTextarea", "enhance"]);
    });

    it("never bundle Vue, nor `process`", () =>
    {
        for (const filename of readdirSync(_dist).filter((name) => name.endsWith(".js")))
        {
            expect(statSync(join(_dist, filename)).size, filename).toBeLessThan(12_000);
            expect(_read(filename), filename).not.toContain("process.env");
        }

        expect(_read("vue.js")).toMatch(/from ?["']vue["']/);
        for (const filename of ["index.js", "elements.js", "clay-vue.global.js"])
        {
            expect(_read(filename), filename).not.toMatch(/["']vue["']/);
        }
    });
});

describe("package.json", () =>
{
    const pkg = JSON.parse(readFileSync(join(_root, "package.json"), "utf-8"));

    it("references only files that exist", () =>
    {
        const refs: string[] = [pkg.main, pkg.unpkg, pkg.jsdelivr, pkg.types];
        const walk = (node: unknown): void =>
        {
            if (typeof node === "string") { refs.push(node); }
            else if (node && typeof node === "object") { Object.values(node).forEach(walk); }
        };

        walk(pkg.exports);

        for (const ref of refs) { expect(existsSync(join(_root, ref)), `"${ref}" doesn't exist`).toBe(true); }
    });

    it("passes publint", async () =>
    {
        const { messages } = await publint({ pkgDir: _root });

        expect(messages.filter(({ type }) => type !== "suggestion")).toEqual([]);
    });
});
