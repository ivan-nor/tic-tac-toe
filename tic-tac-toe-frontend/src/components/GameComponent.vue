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
  <div class="flex flex-col items-center gap-4">
    <p class="text-sm opacity-70">{{ t('gameView.label', { uuid }) }}</p>
    <p
      v-if="statusText"
      class="text-lg font-semibold"
      :class="{
        'text-success': gamePhase === GamePhase.Victory,
        'text-error': gamePhase === GamePhase.Defeat,
      }"
    >
      {{ statusText }}
    </p>
    <div class="card bg-base-100 border-base-300 relative border shadow-md">
      <div class="card-body items-center gap-4">
        <div class="relative" :class="{ 'pointer-events-none opacity-60': loading }">
          <GameBoardComponent
            :board="board"
            :disabled="boardDisabled"
            :win-line-tone="boardWinLineTone"
            @cell-click="onCellClick"
          />
          <span
            v-if="loading"
            class="loading loading-spinner loading-lg pointer-events-none absolute inset-0 m-auto"
            aria-live="polite"
          />
        </div>
        <ul
          v-if="markers"
          class="flex flex-col items-center gap-1 text-sm opacity-80"
        >
          <li>{{ markers.creator.login }} — {{ markers.creator.symbol }}</li>
          <li v-if="markers.opponent">
            {{ markers.opponent.login }} — {{ markers.opponent.symbol }}
          </li>
        </ul>
      </div>
    </div>

    <dialog class="modal modal-top sm:modal-middle" :class="{ 'modal-open': resultModal !== null }">
      <div
        class="modal-box"
        :class="{ 'border border-error': resultModal === GamePhase.Defeat }"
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