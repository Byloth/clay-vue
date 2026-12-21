import type { Disposer } from "./_shared";
import { enhancePointer } from "./pointer";
import { enhancePress } from "./press";

interface Enhancements
{
    dispose: Disposer;
    users: number;
}

// On the document rather than in this module: the custom elements and the Vue
//  adapter are two separate bundles, and a page may well load both.
const _KEY = Symbol.for("@byloth/clay-vue:enhancements");
type EnhancedDocument = Document & { [_KEY]?: Enhancements };

/**
 * Turns the JavaScript enhancements on for the whole document: a tap always
 *  plays the whole squash and a glint follows the pointer. Safe to call many
 *  times (and on the server, where it does nothing).
 *
 * @returns A function which turns them off once nobody else needs them.
 */
export function enhance(): Disposer
{
    if (typeof document === "undefined") { return (): void => { /* Nothing to do on the server. */ }; }

    const root: EnhancedDocument = document;
    if (!(root[_KEY]))
    {
        const disposers = [enhancePress(root), enhancePointer(root)];

        root[_KEY] = {
            dispose: (): void => disposers.forEach((dispose) => dispose()),
            users: 0
        };
    }

    const enhancements = root[_KEY];
    enhancements.users += 1;

    let _disposed = false;
    return (): void =>
    {
        if (_disposed) { return; }
        _disposed = true;

        enhancements.users -= 1;
        if (enhancements.users > 0) { return; }

        enhancements.dispose();
        root[_KEY] = undefined;
    };
}
