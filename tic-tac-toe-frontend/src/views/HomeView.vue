<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import AuthRequiredPanel from '@/components/AuthRequiredPanel.vue'
import { useAuth } from '@/composables/useAuth'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const route = useRoute()
const { loggedIn, currentLogin } = useAuth()

const redirectTarget = computed(() => {
  const value = route.query.redirect
  return typeof value === 'string' ? value : null
})
</script>

<template>
  <div class="hero flex-1 bg-base-200">
    <div class="hero-content w-full max-w-3xl flex-col gap-6 px-4 py-10 text-center">
      <template v-if="loggedIn">
        <div class="space-y-2">
          <h1 class="text-3xl font-bold">{{ t('home.welcome') }}</h1>
          <p v-if="currentLogin" class="text-base opacity-80">
            {{ t('home.welcomeBack', { login: currentLogin }) }}
          </p>
        </div>

        <div class="grid w-full gap-4 sm:grid-cols-2">
          <RouterLink
            to="/create-game"
            class="card bg-base-100 border-base-300 border shadow-md hover:shadow-xl"
          >
            <div class="card-body items-center text-center">
              <h2 class="card-title">{{ t('home.createGameCard') }}</h2>
              <p class="text-sm opacity-70">
                {{ t('home.createGameHint') }}
              </p>
              <div class="card-actions mt-2">
                <span class="btn btn-primary btn-sm">{{ t('home.go') }}</span>
              </div>
            </div>
          </RouterLink>

          <RouterLink
            to="/games"
            class="card bg-base-100 border-base-300 border shadow-md hover:shadow-xl"
          >
            <div class="card-body items-center text-center">
              <h2 class="card-title">{{ t('home.joinGamesCard') }}</h2>
              <p class="text-sm opacity-70">
                {{ t('home.joinGamesHint') }}
              </p>
              <div class="card-actions mt-2">
                <span class="btn btn-secondary btn-sm">{{ t('home.go') }}</span>
              </div>
            </div>
          </RouterLink>
        </div>
      </template>

      <template v-else>
        <div class="space-y-2">
          <h1 class="text-3xl font-bold">{{ t('home.welcome') }}</h1>
        </div>
        <AuthRequiredPanel :redirect="redirectTarget" />
      </template>
    </div>
  </div>
</template>