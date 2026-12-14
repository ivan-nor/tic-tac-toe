<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GameComponent from '@/components/GameComponent.vue'
import GamePageShell from '@/components/GamePageShell.vue'
import GamePageHeader from '@/components/GamePageHeader.vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const uuid = computed(() => String(route.params.uuid ?? ''))
</script>

<template>
  <GamePageShell wide>
    <GamePageHeader
      :show-logo="false"
      :back-label="t('game.back')"
      @back="router.push({ name: 'games' })"
    />
    <GameComponent :uuid="uuid" />
  </GamePageShell>
</template>