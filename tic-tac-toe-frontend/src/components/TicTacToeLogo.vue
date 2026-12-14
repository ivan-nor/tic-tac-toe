<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    size?: 'sm' | 'md' | 'lg'
    compact?: boolean
    layout?: 'stack' | 'inline' | 'responsive'
  }>(),
  { size: 'md', compact: false, layout: 'stack' },
)

const effectiveLayout = computed(() => {
  if (props.compact) {
    return 'inline'
  }
  return props.layout
})

const stackSizeClass = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'ttt-size-sm'
    case 'lg':
      return 'ttt-size-lg'
    default:
      return 'ttt-size-md'
  }
})

const inlineSizeClass = computed(() => {
  if (props.compact) {
    return 'ttt-size-compact'
  }
  switch (props.size) {
    case 'sm':
      return 'ttt-size-inline-sm'
    case 'lg':
      return 'ttt-size-inline-lg'
    default:
      return 'ttt-size-inline-md'
  }
})
</script>

<template>
  <span
    class="ttt-logo-root font-display leading-none tracking-tight"
    :class="[
      stackSizeClass,
      inlineSizeClass,
      `ttt-layout-${effectiveLayout}`,
    ]"
    aria-hidden="true"
  >
    <span class="ttt-logo-stack">
      <span class="ttt-logo-line">TIC</span>
      <span class="ttt-logo-line">TAC</span>
      <span class="ttt-logo-line">TOE</span>
    </span>
    <span class="ttt-logo-inline">
      <span class="ttt-logo-line">TICTACTOE</span>
    </span>
  </span>
</template>

<style scoped>
.ttt-logo-root {
  display: inline-block;
  text-align: center;
}

.ttt-logo-stack {
  display: none;
  flex-direction: column;
  align-items: center;
  user-select: none;
}

.ttt-logo-inline {
  display: none;
  user-select: none;
  white-space: nowrap;
  vertical-align: middle;
}

.ttt-layout-stack .ttt-logo-stack {
  display: inline-flex;
}

.ttt-layout-inline .ttt-logo-inline {
  display: inline-block;
}

.ttt-layout-responsive .ttt-logo-stack {
  display: inline-flex;
}

.ttt-layout-responsive .ttt-logo-inline {
  display: none;
}

@media (min-width: 768px) {
  .ttt-layout-responsive .ttt-logo-stack {
    display: none;
  }

  .ttt-layout-responsive .ttt-logo-inline {
    display: inline-block;
  }
}

.ttt-size-compact .ttt-logo-line {
  font-size: 1rem;
}

@media (min-width: 640px) {
  .ttt-size-compact .ttt-logo-line {
    font-size: 1.125rem;
  }
}

.ttt-size-sm .ttt-logo-line {
  font-size: 1.25rem;
}

@media (min-width: 640px) {
  .ttt-size-sm .ttt-logo-line {
    font-size: 1.5rem;
  }
}

.ttt-size-md .ttt-logo-line {
  font-size: 1.875rem;
}

@media (min-width: 640px) {
  .ttt-size-md .ttt-logo-line {
    font-size: 2.25rem;
  }
}

.ttt-size-lg .ttt-logo-line {
  font-size: 2.25rem;
}

@media (min-width: 640px) {
  .ttt-size-lg .ttt-logo-line {
    font-size: 3rem;
  }
}

@media (min-width: 1024px) {
  .ttt-size-lg .ttt-logo-line {
    font-size: 3.75rem;
  }
}

.ttt-size-inline-sm .ttt-logo-line {
  font-size: 1.25rem;
}

@media (min-width: 640px) {
  .ttt-size-inline-sm .ttt-logo-line {
    font-size: 1.5rem;
  }
}

.ttt-size-inline-md .ttt-logo-line {
  font-size: 1.5rem;
}

@media (min-width: 640px) {
  .ttt-size-inline-md .ttt-logo-line {
    font-size: 1.875rem;
  }
}

.ttt-size-inline-lg .ttt-logo-line {
  font-size: 2.25rem;
}

@media (min-width: 640px) {
  .ttt-size-inline-lg .ttt-logo-line {
    font-size: 3rem;
  }
}

@media (min-width: 1024px) {
  .ttt-size-inline-lg .ttt-logo-line {
    font-size: 3.75rem;
  }
}

.ttt-logo-line {
  color: var(--ttt-yellow, #ffcc00);
  -webkit-text-stroke: 2px #0d0618;
  paint-order: stroke fill;
  text-shadow:
    0 2px 0 #0d0618,
    0 0 12px rgb(255 255 255 / 0.35);
}
</style>