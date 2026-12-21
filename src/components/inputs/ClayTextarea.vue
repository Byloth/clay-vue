<script lang="ts" setup>
    import { useTemplateRef } from "vue";
    import type { TextareaHTMLAttributes } from "vue";

    import { useField } from "../../composables/field";
    import type { FieldProps } from "../../composables/field";
    import ClayField from "../core/ClayField.vue";

    type NativeProps = Omit<TextareaHTMLAttributes, "id" | "value">;

    interface ClayTextareaProps extends FieldProps, /* @vue-ignore */ NativeProps { }

    defineOptions({ inheritAttrs: false });

    const value = defineModel<string>({ default: "" });
    const props = withDefaults(defineProps<ClayTextareaProps>(), {
        id: undefined,
        hint: undefined,
        error: undefined,
        size: "medium"
    });

    const $control = useTemplateRef<HTMLTextAreaElement>("$control");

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
               class="clay-field--textarea"
               :error="error"
               :hint="hint"
               :label="label"
               :label-hidden="labelHidden"
               :size="size">
        <textarea v-bind="control"
                  ref="$control"
                  v-model="value"
                  class="clay-field__control"></textarea>
    </ClayField>
</template>
