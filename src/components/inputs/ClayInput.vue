<script lang="ts" setup>
    import { useTemplateRef } from "vue";
    import type { InputHTMLAttributes } from "vue";

    import { useField } from "../../composables/field";
    import type { FieldProps } from "../../composables/field";
    import type { InputType } from "../../types";
    import ClayField from "../core/ClayField.vue";

    type NativeProps = Omit<InputHTMLAttributes, "autocomplete" | "id" | "size" | "type" | "value">;

    // The native attributes are typed here but not declared as props: they reach
    //  the control untouched.
    interface ClayInputProps extends FieldProps, /* @vue-ignore */ NativeProps
    {
        type?: InputType;
    }

    defineOptions({ inheritAttrs: false });

    // A `number` input gives back a number, exactly as a native `v-model` would.
    const value = defineModel<string | number>({ default: "" });
    const props = withDefaults(defineProps<ClayInputProps>(), {
        id: undefined,
        hint: undefined,
        error: undefined,
        size: "medium",
        type: "text"
    });

    const $control = useTemplateRef<HTMLInputElement>("$control");

    const { id, root, control } = useField(props);

    defineExpose({
        element: $control,

        focus: (options?: FocusOptions): void => $control.value?.focus(options),
        blur: (): void => $control.value?.blur(),
        select: (): void => $control.value?.select()
    });
</script>

<template>
    <ClayField v-bind="root"
               :id="id"
               :error="error"
               :hint="hint"
               :label="label"
               :label-hidden="labelHidden"
               :size="size">
        <template v-if="$slots.prefix" #prefix>
            <slot name="prefix"></slot>
        </template>

        <input v-bind="control"
               ref="$control"
               v-model="value"
               class="clay-field__control"
               :type="type" />

        <template v-if="$slots.suffix" #suffix>
            <slot name="suffix"></slot>
        </template>
    </ClayField>
</template>
