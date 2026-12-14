<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AuthRequiredPanel from '@/components/AuthRequiredPanel.vue'

const route = useRoute()

const redirectTarget = computed(() => {
  const value = route.query.redirect
  return typeof value === 'string' ? value : null
})
</script>

<template>
  <div class="hero flex-1 bg-base-200">
    <div class="hero-content px-4 py-10">
      <AuthRequiredPanel :redirect="redirectTarget" />
    </div>
  </div>
</template>