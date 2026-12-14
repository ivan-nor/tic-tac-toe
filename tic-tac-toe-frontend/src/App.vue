<script setup lang="ts">
import { RouterView } from 'vue-router'
import HeaderComponent from './components/HeaderComponent.vue'
import FooterComponent from './components/FooterComponent.vue'
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <HeaderComponent />
    <main class="flex flex-1 flex-col">
      <RouterView />
    </main>
    <FooterComponent />
  </div>
</template>

<style scoped></style>