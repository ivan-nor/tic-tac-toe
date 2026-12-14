<script setup lang="ts">
import TicTacToeLogo from '@/components/TicTacToeLogo.vue'

withDefaults(
  defineProps<{
    title?: string
    showLogo?: boolean
    logoSize?: 'lg' | 'md'
    backLabel?: string
  }>(),
  {
    showLogo: true,
    logoSize: 'md',
  },
)

const emit = defineEmits<{
  back: []
}>()
</script>

<template>
  <header class="game-page-header w-full">
    <div
      v-if="backLabel || $slots.toolbar"
      class="mb-4 flex w-full flex-wrap items-center justify-between gap-2"
    >
      <button
        v-if="backLabel"
        type="button"
        class="btn btn-primary btn-sm btn-back shrink-0 border-2"
        @click="emit('back')"
      >
        <img
          src="@/assets/chevron-left.svg"
          alt=""
          class="btn-back-icon"
          aria-hidden="true"
        />
        <span class="btn-back-label">{{ backLabel }}</span>
      </button>

      <div
        v-if="$slots.toolbar"
        class="flex flex-wrap gap-2"
        :class="backLabel ? 'justify-end' : 'ml-auto justify-end'"
      >
        <slot name="toolbar" />
      </div>
    </div>

    <div
      v-if="showLogo || title"
      class="flex flex-col items-center gap-3 text-center"
    >
      <TicTacToeLogo v-if="showLogo" :size="logoSize" layout="responsive" />
      <h1 v-if="title" class="game-page-title">{{ title }}</h1>
    </div>
  </header>
</template>