<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps<{
  redirect?: string | null
}>()

const loginTo = computed(() => {
  const target = props.redirect
  if (typeof target === 'string' && target.startsWith('/')) {
    return { path: '/login', query: { redirect: target } }
  }
  return { path: '/login' }
})
</script>

<template>
  <div class="game-panel w-full max-w-md">
    <div class="flex flex-col items-center gap-3 p-6 text-center">
      <h2 class="font-display text-xl font-bold text-primary">{{ t('auth.restrictedTitle') }}</h2>
      <p class="text-sm opacity-80">
        {{ t('auth.restrictedHint') }}
      </p>
      <div class="auth-actions mt-2 grid w-full grid-cols-1 gap-2">
        <RouterLink :to="loginTo" class="btn btn-primary w-full border-2 whitespace-normal">
          {{ t('auth.signIn') }}
        </RouterLink>
        <RouterLink to="/register" class="btn btn-outline w-full border-2 whitespace-normal">
          {{ t('auth.signUp') }}
        </RouterLink>
      </div>
    </div>
  </div>
</template>