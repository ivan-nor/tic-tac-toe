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
  <div class="card bg-base-100 border-base-300 w-full max-w-md border shadow-md">
    <div class="card-body items-center text-center">
      <h2 class="card-title text-lg">{{ t('auth.restrictedTitle') }}</h2>
      <p class="text-sm opacity-80">
        {{ t('auth.restrictedHint') }}
      </p>
      <div class="card-actions mt-2 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
        <RouterLink :to="loginTo" class="btn btn-primary btn-block sm:btn-wide">
          {{ t('auth.signIn') }}
        </RouterLink>
        <RouterLink to="/register" class="btn btn-outline btn-block sm:btn-wide">
          {{ t('auth.signUp') }}
        </RouterLink>
      </div>
    </div>
  </div>
</template>