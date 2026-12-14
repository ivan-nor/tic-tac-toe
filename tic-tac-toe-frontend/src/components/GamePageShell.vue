<template>
  <div class="game-page flex flex-1 flex-col items-center px-4 py-6 sm:px-6 sm:py-10">
    <div
      class="game-page-inner w-full"
      :class="wide ? 'max-w-5xl' : 'max-w-lg lg:max-w-2xl'"
    >
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    wide?: boolean
  }>(),
  { wide: false },
)
</script>