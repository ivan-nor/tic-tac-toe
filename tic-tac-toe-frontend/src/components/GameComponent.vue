<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import GameBoardComponent from '@/components/GameBoardComponent.vue'
import { Cell } from '@/model/board.model'
import { GamePhase } from '@/model/game-phase.model'
import type { Game } from '@/model/game.model'
import { playerMarkers } from '@/model/player-marker.model'
import { useAuth } from '@/composables/useAuth'
import { gamePhaseI18nKey } from '@/i18n/gamePhase'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
import { showError } from '@/services/appToast'
import { getHttpErrorMessage } from '@/services/httpErrors'
import {
  applyPlayerMove,
  canPlayOnBoard,
  createBoard,
  fetchGame,
  gameStatusLabel,
  playTurn,
  resolveGamePhase,
} from '@/services/game.service'

const props = defineProps<{
  uuid: string
}>()

const POLL_MS = 1000

const { currentLogin } = useAuth()
const currentGame = ref<Game | null>(null)
const loading = ref(false)
type FinishedGamePhase = GamePhase.Victory | GamePhase.Defeat | GamePhase.Draw

const resultModal = ref<FinishedGamePhase | null>(null)

function isFinishedGamePhase(phase: GamePhase): phase is FinishedGamePhase {
  return (
    phase === GamePhase.Victory ||
    phase === GamePhase.Defeat ||
    phase === GamePhase.Draw
  )
}

let pollTimer: ReturnType<typeof setInterval> | null = null

function stopPoll() {
  if (pollTimer !== null) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

function startPoll(uuid: string) {
  stopPoll()
  pollTimer = setInterval(() => {
    void refreshGame(uuid, true)
  }, POLL_MS)
}

function onGameUpdated(game: Game, previousPhase: GamePhase | null) {
  const login = currentLogin.value
  const phase = resolveGamePhase(game, login)
  if (isFinishedGamePhase(phase) && previousPhase !== phase) {
    resultModal.value = phase
  }
}

async function refreshGame(uuid: string, silent = false) {
  const login = currentLogin.value
  if (!login) {
    currentGame.value = null
    return
  }

  const previousPhase = currentGame.value
    ? resolveGamePhase(currentGame.value, login)
    : null

  if (!silent) {
    loading.value = true
  }
  try {
    const game = await fetchGame(uuid, login)
    currentGame.value = game
    onGameUpdated(game, previousPhase)
  } catch (e) {
    if (!silent) {
      currentGame.value = null
    }
    const message = getHttpErrorMessage(e)
    showError(message, silent ? 'game-poll' : 'game-fetch')
  } finally {
    if (!silent) {
      loading.value = false
    }
  }
}

watch(
  () => props.uuid,
  (uuid) => {
    stopPoll()
    resultModal.value = null
    if (!uuid) {
      currentGame.value = null
      return
    }
    void refreshGame(uuid)
    startPoll(uuid)
  },
  { immediate: true },
)

onUnmounted(() => {
  stopPoll()
})

const board = computed(() => currentGame.value?.board ?? createBoard())
const markers = computed(() =>
  currentGame.value ? playerMarkers(currentGame.value) : null,
)
const statusText = computed(() =>
  currentGame.value ? gameStatusLabel(currentGame.value, currentLogin.value) : null,
)
const gamePhase = computed(() =>
  currentGame.value
    ? resolveGamePhase(currentGame.value, currentLogin.value)
    : null,
)
const resultModalText = computed(() =>
  resultModal.value !== null ? t(gamePhaseI18nKey(resultModal.value)) : '',
)

const boardWinLineTone = computed<'success' | 'error' | null>(() => {
  if (gamePhase.value === GamePhase.Victory) {
    return 'success'
  }
  if (gamePhase.value === GamePhase.Defeat) {
    return 'error'
  }
  return null
})

const boardDisabled = computed(
  () =>
    loading.value ||
    !currentGame.value ||
    !canPlayOnBoard(currentGame.value, currentLogin.value),
)

async function onCellClick(row: number, col: number) {
  const game = currentGame.value
  const login = currentLogin.value
  if (!game || !login || !canPlayOnBoard(game, login)) {
    return
  }

  const mark =
    game.creatorLogin === login || game.creatorId === login
      ? Cell.Player1
      : Cell.Player2

  const nextBoard = applyPlayerMove(game.board, row, col, mark)
  if (!nextBoard) {
    return
  }

  const previousPhase = resolveGamePhase(game, login)
  loading.value = true
  try {
    const updated = await playTurn({ uuid: game.uuid, board: nextBoard }, login)
    currentGame.value = updated
    onGameUpdated(updated, previousPhase)
  } catch (e) {
    showError(getHttpErrorMessage(e))
  } finally {
    loading.value = false
  }
}

function closeResultModal() {
  resultModal.value = null
}
</script>

<template>
  <div class="game-panel w-full p-4 sm:p-6">
    <div class="flex flex-col items-center gap-5 lg:flex-row lg:items-start lg:justify-center lg:gap-10">
      <p class="sr-only">{{ t('gameView.label', { uuid }) }}</p>

      <div class="flex w-full max-w-sm flex-col items-center gap-4 lg:max-w-md">
        <div
          v-if="statusText"
          class="ttt-turn-banner font-display text-lg font-semibold sm:text-xl"
          :class="{
            'text-success': gamePhase === GamePhase.Victory,
            'text-error': gamePhase === GamePhase.Defeat,
            'text-primary': gamePhase !== GamePhase.Victory && gamePhase !== GamePhase.Defeat,
          }"
        >
          {{ statusText }}
        </div>

        <div class="relative w-full place-items-center lg:place-items-start">
          <div
            class="relative mx-auto w-fit"
            :class="{ 'pointer-events-none opacity-60': loading }"
          >
            <GameBoardComponent
              :board="board"
              :disabled="boardDisabled"
              :win-line-tone="boardWinLineTone"
              @cell-click="onCellClick"
            />
            <span
              v-if="loading"
              class="loading loading-spinner loading-lg text-primary pointer-events-none absolute inset-0 m-auto"
              aria-live="polite"
            />
          </div>
        </div>
      </div>

      <aside
        v-if="markers"
        class="w-full max-w-sm space-y-3 text-sm lg:max-w-xs lg:pt-8"
      >
        <h2 class="font-display text-lg font-bold text-primary">
          {{ t('gameView.playersTitle') }}
        </h2>
        <ul class="game-panel space-y-2 p-3 text-base-content/90">
          <li class="flex items-center justify-between gap-2">
            <span>{{ markers.creator.login }}</span>
            <span class="ttt-cell--x font-display text-xl font-bold">{{
              markers.creator.symbol
            }}</span>
          </li>
          <li
            v-if="markers.opponent"
            class="flex items-center justify-between gap-2 border-t border-base-content/10 pt-2"
          >
            <span>{{ markers.opponent.login }}</span>
            <span class="ttt-cell--o font-display text-xl font-bold">{{
              markers.opponent.symbol
            }}</span>
          </li>
        </ul>
        <p class="font-mono text-xs opacity-60 break-all">{{ uuid }}</p>
      </aside>
    </div>

    <dialog class="modal modal-top sm:modal-middle" :class="{ 'modal-open': resultModal !== null }">
      <div
        class="modal-box game-panel border-base-content/15"
        :class="{ 'border-error': resultModal === GamePhase.Defeat }"
      >
        <h3
          class="text-lg font-bold"
          :class="{
            'text-success': resultModal === GamePhase.Victory,
            'text-error': resultModal === GamePhase.Defeat,
          }"
        >
          {{ resultModalText }}
        </h3>
        <div class="modal-action">
          <button
            type="button"
            class="btn"
            :class="resultModal === GamePhase.Defeat ? 'btn-error' : 'btn-primary'"
            @click="closeResultModal"
          >
            {{ t('gameView.modalOk') }}
          </button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button type="button" @click="closeResultModal">{{ t('gameView.modalClose') }}</button>
      </form>
    </dialog>
  </div>
</template>