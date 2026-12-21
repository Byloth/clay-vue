import { onBeforeUnmount, onMounted } from "vue";

import { enhance } from "../enhancements";

/**
 * Keeps the document-wide enhancements on for as long as the component lives.
 *
 * The component itself never knows whether it's pressed: that's an attribute the
 *  enhancement owns and only the CSS reads.
 */
export function useEnhancements(): void
{
    let _dispose: (() => void) | null = null;

    onMounted((): void => { _dispose = enhance(); });
    onBeforeUnmount((): void => { _dispose?.(); });
}
