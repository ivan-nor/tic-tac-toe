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
</script>

<template>
  <div class="relative w-fit max-w-[min(90vw,20rem)]">
    <div class="grid grid-cols-3 gap-1.5 sm:gap-2">
      <template v-for="(row, rowIndex) in board" :key="`row-${rowIndex}`">
        <button
          v-for="(cell, colIndex) in row"
          :key="`${rowIndex}-${colIndex}`"
          type="button"
          class="btn btn-lg btn-outline aspect-square h-14 w-14 text-2xl font-bold sm:h-16 sm:w-16"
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
</template>