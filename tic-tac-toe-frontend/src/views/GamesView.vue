<script setup lang="ts">
import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Game } from '@/model/game.model'
import GamePageShell from '@/components/GamePageShell.vue'
import GamePageHeader from '@/components/GamePageHeader.vue'
import { useAuth } from '@/composables/useAuth'
import { useGames } from '@/composables/useGames'
import { opponentLabel, turnLabel } from '@/services/game.service'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { currentLogin, logout } = useAuth()
const { games, listLoading, joiningUuid, loadGames, joinFromList } = useGames()

async function onJoin(game: Game) {
  const toOpen = await joinFromList(game)
  if (toOpen) {
    await openGame(toOpen)
  }
}

function openGame(game: Game) {
  return router.push({
    name: 'game',
    params: { uuid: game.uuid },
  })
}

async function onLogout() {
  await logout()
  await router.push({ name: 'login' })
}

watch(() => route.fullPath, () => void loadGames(), { immediate: true })
</script>

<template>
  <GamePageShell wide>
    <GamePageHeader
      :title="t('games.title')"
      :back-label="t('game.back')"
      @back="router.push({ name: 'home' })"
    >
      <template #toolbar>
        <button
          type="button"
          class="btn btn-primary btn-sm border-2 sm:btn-md"
          @click="router.push({ name: 'create-game' })"
        >
          {{ t('games.create') }}
        </button>
        <button
          type="button"
          class="btn btn-outline btn-error btn-sm border-2 sm:btn-md"
          @click="onLogout"
        >
          {{ t('nav.logout') }}
        </button>
      </template>
    </GamePageHeader>

    <div class="game-panel relative min-h-[8rem] p-4 sm:p-6">
      <span
        v-if="listLoading"
        class="loading loading-spinner loading-md text-primary absolute top-6 left-1/2 z-10 -translate-x-1/2"
        aria-live="polite"
      />

      <p
        v-if="!listLoading && games.length === 0"
        class="py-8 text-center text-base-content/80"
      >
        {{ t('games.empty') }}
      </p>

      <ul
        v-if="games.length > 0"
        class="mx-auto flex w-full max-w-2xl flex-col gap-3"
        :class="{ 'pointer-events-none opacity-60': listLoading }"
      >
        <li v-for="game in games" :key="game.uuid">
          <button
            type="button"
            class="game-list-item w-full text-left shadow-sm transition-transform hover:scale-[1.01]"
            :class="{ loading: joiningUuid === game.uuid }"
            :disabled="joiningUuid !== null"
            @click="onJoin(game)"
          >
            <div
              class="flex flex-col gap-2 p-4 sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4"
            >
              <div class="min-w-0">
                <p class="font-display text-base font-bold">
                  {{ game.creatorLogin }}
                </p>
                <p class="font-mono text-xs opacity-70 truncate" :title="game.uuid">
                  {{ game.uuid }}
                </p>
              </div>
              <div class="flex flex-wrap gap-x-3 gap-y-1 text-sm sm:justify-end">
                <span v-if="opponentLabel(game, currentLogin)" class="font-semibold">
                  {{ opponentLabel(game, currentLogin) }}
                </span>
                <span class="font-bold">{{ turnLabel(game, currentLogin) }}</span>
              </div>
            </div>
          </button>
        </li>
      </ul>
    </div>
  </GamePageShell>
</template>