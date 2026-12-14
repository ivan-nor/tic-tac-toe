<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <div class="hero flex-1 bg-base-200">
    <div class="hero-content flex-col gap-4 px-4 py-10 text-center">
      <p class="text-6xl font-bold opacity-20">404</p>
      <h1 class="text-2xl font-semibold">{{ t('notFound.title') }}</h1>
      <p class="max-w-md text-sm opacity-70">
        {{ t('notFound.hint') }}
      </p>
      <RouterLink to="/" class="btn btn-primary">
        {{ t('notFound.toHome') }}
      </RouterLink>
    </div>
  </div>
</template>