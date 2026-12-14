<script setup lang="ts">
import { RouterLink } from 'vue-router'
import GamePageShell from '@/components/GamePageShell.vue'
import GamePageHeader from '@/components/GamePageHeader.vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <GamePageShell>
    <div class="game-panel flex flex-col items-center gap-4 p-8 text-center">
      <GamePageHeader :title="t('notFound.title')" />
      <p class="font-display text-6xl font-bold text-primary/40">404</p>
      <p class="max-w-md text-sm text-base-content/80">
        {{ t('notFound.hint') }}
      </p>
      <RouterLink to="/" class="btn btn-primary mt-2 border-2">
        {{ t('notFound.toHome') }}
      </RouterLink>
    </div>
  </GamePageShell>
</template>