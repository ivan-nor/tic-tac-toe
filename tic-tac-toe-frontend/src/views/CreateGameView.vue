<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import GamePageShell from '@/components/GamePageShell.vue'
import GamePageHeader from '@/components/GamePageHeader.vue'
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
  <GamePageShell>
    <GamePageHeader
      :title="t('createGame.title')"
      :back-label="t('createGame.back')"
      @back="router.push({ name: 'games' })"
    />

    <div class="mx-auto flex w-full max-w-md flex-col gap-4">
      <button
        type="button"
        class="ttt-menu-btn"
        :class="{ loading: loadingVsComputer }"
        :disabled="anyLoading() || !currentLogin"
        @click="onCreate(true)"
      >
        <span aria-hidden="true">🤖</span>
        {{ t('createGame.vsComputer') }}
      </button>
      <button
        type="button"
        class="ttt-menu-btn"
        :class="{ loading: loadingVsHuman }"
        :disabled="anyLoading() || !currentLogin"
        @click="onCreate(false)"
      >
        <span aria-hidden="true">👤</span>
        {{ t('createGame.vsHuman') }}
      </button>
    </div>
  </GamePageShell>
</template>