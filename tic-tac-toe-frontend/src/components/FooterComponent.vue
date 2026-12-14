<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <footer class="footer footer-game footer-center relative z-0 p-4 text-base-content">
    <p class="text-xs opacity-80">
      {{ t('footer.line') }}
    </p>
  </footer>
</template>

<style scoped></style>