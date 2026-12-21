<script lang="ts" setup>
    import { ref } from "vue";

    import ClayButton from "../components/ClayButton.vue";
    import ClayCard from "../components/ClayCard.vue";
    import ClayInput from "../components/inputs/ClayInput.vue";

    interface LoginFormProps
    {
        /** Where the form goes with scripts off. */
        action?: string;

        error?: string;
        glass?: boolean;
    }

    defineProps<LoginFormProps>();

    const emit = defineEmits<{ submit: [credentials: { email: string, password: string }] }>();

    const email = ref("");
    const password = ref("");
</script>

<template>
    <ClayCard :glass="glass">
        <!-- `post` matters: with scripts off, a `get` would write the password in the URL. -->
        <form class="login-form"
              method="post"
              :action="action"
              @submit.prevent="emit('submit', { email, password })">
            <ClayInput v-model="email"
                       autocomplete="username"
                       label="Email"
                       name="email"
                       placeholder="you@example.com"
                       required
                       type="email" />
            <ClayInput v-model="password"
                       autocomplete="current-password"
                       :error="error"
                       label="Password"
                       name="password"
                       required
                       type="password" />
            <hr />
            <ClayButton block type="submit">
                Log in
            </ClayButton>
        </form>
    </ClayCard>
</template>

<style lang="scss">
    @use "@/assets/scss/functions";
    @use "@/assets/scss/layers";
    @use "@/assets/scss/mixins";

    @layer clay.templates
    {
        .login-form
        {
            display: flex;
            flex-direction: column;
            gap: 1em;

            // A groove pressed into the card, lit like everything else.
            hr
            {
                @include mixins.clay-light;

                background-color: var(--clay-color-well);
                border: none;
                border-radius: 999px;
                box-shadow: #{functions.sunk()};
                height: 0.35em;
                margin: 0.35em 0;
                width: 100%;
            }
        }
    }
</style>
