<script setup lang="ts">
import { RouterView } from 'vue-router'
import HeaderComponent from './components/HeaderComponent.vue'
import FooterComponent from './components/FooterComponent.vue'
</script>

<template>
  <div class="app-shell flex min-h-screen min-w-[360px] flex-col">
    <div class="game-bg" aria-hidden="true" />
    <HeaderComponent />
    <main class="relative z-0 flex flex-1 flex-col">
      <RouterView />
    </main>
    <FooterComponent />
  </div>
</template>

<style scoped></style>