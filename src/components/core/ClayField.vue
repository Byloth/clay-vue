<script lang="ts" setup>
    import { computed } from "vue";

    import type { FieldProps } from "../../composables/field";

    // Internal: the label, the well and the messages shared by every text field.
    //  The markup is the public one, see `assets/scss/components/_field.scss`.
    const props = defineProps<FieldProps & { id: string }>();

    const classes = computed((): Record<string, boolean> => ({
        [`clay-field--${props.size}`]: (props.size !== undefined) && (props.size !== "medium")
    }));
</script>

<template>
    <div class="clay-field" :class="classes">
        <label class="clay-field__label"
               :class="{ 'clay-field__label--hidden': labelHidden }"
               :for="id">{{ label }}</label>

        <div class="clay-field__well">
            <slot name="prefix"></slot>
            <slot></slot>
            <slot name="suffix"></slot>
        </div>

        <!-- Always there: a live region only speaks if it exists before its text does. -->
        <div :id="`${id}-error`"
             class="clay-field__error"
             aria-live="polite">
            {{ error }}
        </div>

        <p v-if="hint"
           :id="`${id}-hint`"
           class="clay-field__hint">
            {{ hint }}
        </p>
    </div>
</template>
