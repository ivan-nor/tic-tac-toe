<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { createGame } from '@/services/game.service'
import { showError } from '@/services/appToast'
import { getHttpErrorMessage } from '@/services/httpErrors'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const router = useRouter()
const { currentLogin } = useAuth()

const loadingVsComputer = ref(false)
const loadingVsHuman = ref(false)

const anyLoading = () => loadingVsComputer.value || loadingVsHuman.value

async function onCreate(vsComputer: boolean) {
  const login = currentLogin.value
  if (!login || anyLoading()) {
    return
  }

  if (vsComputer) {
    loadingVsComputer.value = true
  } else {
    loadingVsHuman.value = true
  }
  try {
    const game = await createGame(login, vsComputer)
    await router.push({
      name: 'game',
      params: { uuid: game.uuid },
    })
  } catch (e) {
    showError(getHttpErrorMessage(e))
  } finally {
    loadingVsComputer.value = false
    loadingVsHuman.value = false
  }
}
</script>

<template>
  <div class="hero flex-1 bg-base-200">
    <div class="hero-content w-full max-w-3xl flex-col items-stretch gap-6 px-4 py-10">
      <div
        class="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <h1 class="text-2xl font-bold sm:text-3xl">{{ t('createGame.title') }}</h1>
        <button
          type="button"
          class="btn btn-ghost btn-sm sm:btn-md self-start sm:self-auto"
          @click="router.push({ name: 'games' })"
        >
          {{ t('createGame.back') }}
        </button>
      </div>

      <div class="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          class="btn btn-primary flex-1"
          :class="{ loading: loadingVsComputer }"
          :disabled="anyLoading() || !currentLogin"
          @click="onCreate(true)"
        >
          {{ t('createGame.vsComputer') }}
        </button>
        <button
          type="button"
          class="btn btn-secondary flex-1"
          :class="{ loading: loadingVsHuman }"
          :disabled="anyLoading() || !currentLogin"
          @click="onCreate(false)"
        >
          {{ t('createGame.vsHuman') }}
        </button>
      </div>
    </div>
  </div>
</template>
