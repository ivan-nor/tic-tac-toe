<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GameComponent from '@/components/GameComponent.vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const uuid = computed(() => String(route.params.uuid ?? ''))
</script>

<template>
  <div class="flex flex-1 flex-col items-center bg-base-200 px-4 py-10">
    <div class="mb-6 flex w-full max-w-3xl">
      <button type="button" class="btn btn-ghost" @click="router.push({ name: 'games' })">
        {{ t('game.back') }}
      </button>
    </div>
    <GameComponent :uuid="uuid" />
  </div>
</template>
