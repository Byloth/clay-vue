export type Disposer = () => void;

/**
 * Whatever wears the clay look and can be pushed. It matches a native element
 *  styled by the library, no matter who rendered it: plain HTML, `<clay-button>`,
 *  Vue or any other framework.
 */
const _TARGETS = ".clay-button, :is(clay-button, [data-clay='button']) > :is(button, a)";

export function isInert(el: Element): boolean
{
    return (el.matches(":disabled")) || (el.getAttribute("aria-disabled") === "true");
}

/** The enhanced element an event happened on, looking through open shadow roots too. */
export function findTarget(event: Event): HTMLElement | null
{
    for (const node of event.composedPath())
    {
        if ((node instanceof HTMLElement) && (node.matches(_TARGETS))) { return node; }
    }

    return null;
}
