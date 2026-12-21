import { enhance } from "./enhancements";
import type { Elevation, Size, Tone } from "./types";

// The package must stay importable on the server, where there's no `HTMLElement`.
const _HTMLElement = globalThis.HTMLElement ?? (Object as unknown as typeof HTMLElement);

// Frameworks set `undefined` and `null` to say "nothing": that's a missing attribute.
const _reflect = (el: Element, name: string, value: string | null | undefined): void =>
{
    if ((value === null) || (value === undefined)) { el.removeAttribute(name); }
    else { el.setAttribute(name, value); }
};

// The stylesheet knows `<clay-button>` and `<clay-card>` by name. Registered with
//  another prefix, an element says what it is through an attribute instead.
const _identify = (el: Element, name: string): void =>
{
    if (el.localName !== `clay-${name}`) { el.setAttribute("data-clay", name); }
};

/**
 * `<clay-button tone="danger"><button type="submit">Delete</button></clay-button>`
 *
 * A wrapper around a *native* control, which stays where the author (or their
 *  framework) put it: the element never creates, moves nor removes a child.
 *  The look comes from CSS alone, so this class only adds typed properties and
 *  turns the enhancements on. The button is just as good if it never runs.
 */
export class ClayButtonElement extends _HTMLElement
{
    private _dispose: (() => void) | null = null;

    /** The native control inside: the one to disable, submit with or listen to. */
    public get control(): HTMLButtonElement | HTMLAnchorElement | null
    {
        return this.querySelector<HTMLButtonElement | HTMLAnchorElement>(":scope > :is(button, a)");
    }

    public get size(): Size { return (this.getAttribute("size") as Size | null) ?? "medium"; }
    public set size(value: Size | null | undefined) { _reflect(this, "size", value); }

    public get tone(): Tone { return (this.getAttribute("tone") as Tone | null) ?? "primary"; }
    public set tone(value: Tone | null | undefined) { _reflect(this, "tone", value); }

    public get block(): boolean { return this.hasAttribute("block"); }
    public set block(value: boolean) { this.toggleAttribute("block", !!(value)); }

    public connectedCallback(): void
    {
        _identify(this, "button");

        this._dispose ??= enhance();
    }
    public disconnectedCallback(): void
    {
        this._dispose?.();
        this._dispose = null;
    }

    public override focus(options?: FocusOptions): void { this.control?.focus(options); }
    public override click(): void { this.control?.click(); }
}

/** `<clay-card elevation="high">…</clay-card>`: the element itself is the card. */
export class ClayCardElement extends _HTMLElement
{
    public get elevation(): Elevation { return (this.getAttribute("elevation") as Elevation | null) ?? "medium"; }
    public set elevation(value: Elevation | null | undefined) { _reflect(this, "elevation", value); }

    public get glass(): boolean { return this.hasAttribute("glass"); }
    public set glass(value: boolean) { this.toggleAttribute("glass", !!(value)); }

    public connectedCallback(): void { _identify(this, "card"); }
}

export interface DefineOptions
{
    /** What the tags start with: `acme` registers `<acme-button>` and `<acme-card>`. */
    prefix?: string;
}

/**
 * Registers the custom elements, once: names already taken are left alone.
 *
 * Each call registers classes of its own, since the browser doesn't accept the
 *  same one under two names.
 */
export function defineClay({ prefix = "clay" }: DefineOptions = {}): void
{
    if (typeof customElements === "undefined") { return; }

    const _define = (name: string, element: CustomElementConstructor): void =>
    {
        const tag = `${prefix}-${name}`;
        if (!(customElements.get(tag))) { customElements.define(tag, element); }
    };

    _define("button", (prefix === "clay") ? ClayButtonElement : class extends ClayButtonElement { });
    _define("card", (prefix === "clay") ? ClayCardElement : class extends ClayCardElement { });
}

declare global
{
    interface HTMLElementTagNameMap
    {
        "clay-button": ClayButtonElement;
        "clay-card": ClayCardElement;
    }
}

export { enhance };
export type { Elevation, Size, Tone };
