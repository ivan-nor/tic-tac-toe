<script setup lang="ts">
import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Game } from '@/model/game.model'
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
  <div class="hero flex-1 bg-base-200">
    <div class="hero-content w-full max-w-3xl flex-col items-stretch gap-6 px-4 py-10">
      <div
        class="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <h1 class="text-2xl font-bold sm:text-3xl">{{ t('games.title') }}</h1>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="btn btn-primary btn-sm sm:btn-md"
            @click="router.push({ name: 'create-game' })"
          >
            {{ t('games.create') }}
          </button>
          <button type="button" class="btn btn-error btn-sm sm:btn-md" @click="onLogout">
            {{ t('nav.logout') }}
          </button>
        </div>
      </div>

      <div class="relative min-h-[8rem] w-full">
        <span
          v-if="listLoading"
          class="loading loading-spinner loading-md absolute top-4 left-1/2 z-10 -translate-x-1/2"
          aria-live="polite"
        />

        <p
          v-if="!listLoading && games.length === 0"
          class="py-6 text-center opacity-70"
        >
          {{ t('games.empty') }}
        </p>

        <ul
          v-if="games.length > 0"
          class="flex w-full flex-col gap-2"
          :class="{ 'pointer-events-none opacity-60': listLoading }"
        >
          <li v-for="game in games" :key="game.uuid">
            <button
              type="button"
              class="game-list-item card bg-base-100 border-base-300 w-full border shadow-sm transition-shadow hover:shadow-md"
              :class="{ loading: joiningUuid === game.uuid }"
              :disabled="joiningUuid !== null"
              @click="onJoin(game)"
            >
              <div
                class="card-body flex flex-col gap-2 p-4 sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4"
              >
                <div class="min-w-0 text-left">
                  <p
                    class="font-mono text-xs opacity-70 truncate"
                    :title="game.uuid"
                  >
                    {{ game.uuid }}
                  </p>
                  <p class="text-sm font-medium">{{ game.creatorLogin }}</p>
                </div>
                <div class="flex flex-wrap gap-x-3 gap-y-1 text-left text-sm sm:justify-end">
                  <span v-if="opponentLabel(game, currentLogin)" class="opacity-80">
                    {{ opponentLabel(game, currentLogin) }}
                  </span>
                  <span class="font-medium">{{ turnLabel(game, currentLogin) }}</span>
                </div>
              </div>
            </button>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>