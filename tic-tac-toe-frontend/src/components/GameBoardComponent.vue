<script setup lang="ts">
import { computed } from 'vue'
import { findWinLineSvg } from '@/model/board.utils'
import type { Board } from '@/model/board.model'
import { cellSymbol } from '@/model/board.model'
import { Cell } from '@/model/board.model'

const props = defineProps<{
  board: Board
  disabled?: boolean
  winLineTone?: 'success' | 'error' | null
}>()

const emit = defineEmits<{
  'cell-click': [row: number, col: number]
}>()

const winLine = computed(() =>
  props.winLineTone ? findWinLineSvg(props.board) : null,
)

function onCellClick(row: number, col: number) {
  if (props.disabled) {
    return
  }
  if (props.board[row]?.[col] !== Cell.Empty) {
    return
  }
  emit('cell-click', row, col)
}

function cellClass(cell: Cell) {
  if (cell === Cell.Player1) {
    return 'ttt-cell--x'
  }
  if (cell === Cell.Player2) {
    return 'ttt-cell--o'
  }
  return ''
}
</script>

<template>
  <div class="ttt-board-frame w-fit max-w-[min(92vw,22rem)] lg:max-w-none">
    <div class="relative w-fit">
      <div class="grid grid-cols-3 gap-2 sm:gap-2.5 lg:gap-3">
        <template v-for="(row, rowIndex) in board" :key="`row-${rowIndex}`">
          <button
            v-for="(cell, colIndex) in row"
            :key="`${rowIndex}-${colIndex}`"
            type="button"
            class="ttt-cell h-[clamp(4.5rem,18vw,6.5rem)] w-[clamp(4.5rem,18vw,6.5rem)]"
            :class="cellClass(cell)"
            :disabled="disabled || cell !== Cell.Empty"
            @click="onCellClick(rowIndex, colIndex)"
          >
            {{ cellSymbol(cell) }}
          </button>
        </template>
      </div>
      <svg
        v-if="winLine"
        :viewBox="`0 0 ${board.length} ${board.length}`"
        class="pointer-events-none absolute inset-0 size-full"
        :class="winLineTone === 'success' ? 'text-success' : 'text-error'"
        aria-hidden="true"
      >
        <line
          :x1="winLine.x1"
          :y1="winLine.y1"
          :x2="winLine.x2"
          :y2="winLine.y2"
          stroke="currentColor"
          stroke-width="0.12"
          stroke-linecap="round"
        />
      </svg>
    </div>
  </div>
</template>