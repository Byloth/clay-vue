<script lang="ts" setup>
    import { computed } from "vue";

    import type { Elevation } from "../types";

    interface ClayCardProps
    {
        /** How far from the surface it is. `sunk` turns it into a well. */
        elevation?: Elevation;

        /** Lets what's behind it shine through. */
        glass?: boolean;

        /** The element to render: `section`, `article`, `li`… */
        tag?: string;
    }

    const props = withDefaults(defineProps<ClayCardProps>(), {
        elevation: "medium",
        tag: "div"
    });

    const classes = computed((): Record<string, boolean> => ({
        [`clay-card--elevation-${props.elevation}`]: props.elevation !== "medium",
        "clay-card--glass": props.glass
    }));
</script>

<template>
    <component :is="tag"
               class="clay-card"
               :class="classes">
        <slot></slot>
    </component>
</template>
