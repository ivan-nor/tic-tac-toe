<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import AuthRequiredPanel from '@/components/AuthRequiredPanel.vue'
import GamePageShell from '@/components/GamePageShell.vue'
import GamePageHeader from '@/components/GamePageHeader.vue'
import { useAuth } from '@/composables/useAuth'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const route = useRoute()
const { loggedIn } = useAuth()

const redirectTarget = computed(() => {
  const value = route.query.redirect
  return typeof value === 'string' ? value : null
})
</script>

<template>
  <GamePageShell>
    <div class="flex flex-col items-center gap-8 text-center">
      <GamePageHeader :show-logo="true" logo-size="lg" />

      <template v-if="loggedIn">
        <div class="flex w-full max-w-md flex-col gap-4">
          <RouterLink to="/create-game" class="ttt-menu-btn">
            <span aria-hidden="true">▶</span>
            {{ t('home.createGameCard') }}
          </RouterLink>
          <RouterLink to="/games" class="ttt-menu-btn">
            <span aria-hidden="true">☰</span>
            {{ t('home.joinGamesCard') }}
          </RouterLink>
        </div>
      </template>

      <template v-else>
        <AuthRequiredPanel :redirect="redirectTarget" />
      </template>
    </div>
  </GamePageShell>
</template>