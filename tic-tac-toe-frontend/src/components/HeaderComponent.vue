<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import UserAvatar from './UserAvatar.vue'
import { useAuth } from '@/composables/useAuth'
import { useAppLocale } from '@/composables/useAppLocale'
import type { AppLocale } from '@/i18n'

const router = useRouter()
const route = useRoute()
const { t } = useI18n()
const { loggedIn, currentLogin, logout } = useAuth()
const { currentLocale, switchLocale } = useAppLocale()

const showHeaderLogout = computed(
  () => loggedIn.value && route.name !== 'games',
)

const greetingText = computed(() => {
  if (!loggedIn.value) {
    return ''
  }
  if (currentLogin.value) {
    return t('nav.greetingWithLogin', { login: currentLogin.value })
  }
  return t('nav.greeting')
})

function navLinkClass(active: boolean) {
  return active
    ? 'font-semibold underline decoration-2 underline-offset-4'
    : 'font-normal opacity-80 hover:opacity-100'
}

async function onLogout() {
  await logout()
  await router.push({ name: 'login' })
}

function onLocaleClick(locale: AppLocale) {
  switchLocale(locale)
}
</script>

<template>
  <header class="navbar border-b border-base-300 bg-base-100 px-2 sm:px-4">
    <div class="navbar-start min-w-0 gap-1 sm:gap-2">
      <div class="dropdown">
        <div
          tabindex="0"
          role="button"
          class="btn btn-ghost btn-square lg:hidden"
          :aria-label="t('nav.menu')"
        >
          <img
            src="@/assets/menu.svg"
            alt=""
            class="header-icon h-5 w-5"
            aria-hidden="true"
          />
        </div>
        <ul
          tabindex="0"
          class="menu menu-sm dropdown-content bg-base-100 rounded-box z-50 mt-3 w-52 p-2 shadow-lg"
        >
          <li>
            <RouterLink to="/" :class="navLinkClass(route.name === 'home')">
              {{ t('nav.home') }}
            </RouterLink>
          </li>
          <template v-if="loggedIn">
            <li>
              <RouterLink
                to="/games"
                :class="navLinkClass(route.name === 'games')"
              >
                {{ t('nav.games') }}
              </RouterLink>
            </li>
            <li>
              <RouterLink
                to="/create-game"
                :class="navLinkClass(route.name === 'create-game')"
              >
                {{ t('nav.createGame') }}
              </RouterLink>
            </li>
          </template>
        </ul>
      </div>

      <RouterLink
        to="/"
        class="shrink-0 cursor-pointer text-base-content"
        :aria-label="t('nav.home')"
      >
        <img src="@/assets/logo.svg" alt="" class="header-icon h-10 w-auto sm:h-12" />
      </RouterLink>

      <nav class="menu menu-horizontal hidden gap-1 px-1 lg:flex">
        <li>
          <RouterLink to="/" :class="navLinkClass(route.name === 'home')">
            {{ t('nav.home') }}
          </RouterLink>
        </li>
        <template v-if="loggedIn">
          <li>
            <RouterLink to="/games" :class="navLinkClass(route.name === 'games')">
              {{ t('nav.games') }}
            </RouterLink>
          </li>
          <li>
            <RouterLink
              to="/create-game"
              :class="navLinkClass(route.name === 'create-game')"
            >
              {{ t('nav.createGame') }}
            </RouterLink>
          </li>
        </template>
      </nav>
    </div>

    <div class="navbar-end min-h-10 shrink-0 gap-1 sm:gap-2">
      <div
        v-if="loggedIn"
        class="tooltip tooltip-bottom hidden max-w-[10rem] md:block"
        :data-tip="greetingText"
      >
        <UserAvatar class="cursor-default" />
      </div>

      <div
        class="locale-switch inline-flex shrink-0 gap-0.5 rounded-[var(--radius-field)] bg-base-200 p-0.5 ring-1 ring-base-content/20"
        role="group"
        :aria-label="t('nav.language')"
      >
        <button
          type="button"
          class="btn btn-xs h-7 min-h-7 min-w-10 border-0 px-2 font-semibold shadow-none"
          :class="
            currentLocale === 'ru'
              ? 'locale-switch-active bg-base-100 text-base-content'
              : 'bg-transparent text-base-content/65 hover:bg-base-300/50 hover:text-base-content'
          "
          :aria-pressed="currentLocale === 'ru'"
          :aria-current="currentLocale === 'ru' ? 'true' : undefined"
          @click="onLocaleClick('ru')"
        >
          RU
        </button>
        <button
          type="button"
          class="btn btn-xs h-7 min-h-7 min-w-10 border-0 px-2 font-semibold shadow-none"
          :class="
            currentLocale === 'en'
              ? 'locale-switch-active bg-base-100 text-base-content'
              : 'bg-transparent text-base-content/65 hover:bg-base-300/50 hover:text-base-content'
          "
          :aria-pressed="currentLocale === 'en'"
          :aria-current="currentLocale === 'en' ? 'true' : undefined"
          @click="onLocaleClick('en')"
        >
          EN
        </button>
      </div>

      <label
        class="swap swap-rotate grid h-8 w-8 shrink-0 cursor-pointer place-items-center"
      >
        <input
          type="checkbox"
          class="theme-controller"
          value="light"
          :aria-label="t('nav.themeToggle')"
        />
        <img src="@/assets/moon.svg" alt="" class="header-icon swap-off h-7 w-auto max-w-8 sm:h-8" />
        <img src="@/assets/sun.svg" alt="" class="header-icon swap-on h-7 w-auto max-w-8 sm:h-8" />
      </label>

      <div
        class="flex min-w-[5.25rem] shrink-0 items-center justify-end"
        data-testid="header-auth-action"
      >
        <button
          v-if="showHeaderLogout"
          type="button"
          class="btn btn-error btn-sm whitespace-nowrap"
          @click="onLogout"
        >
          {{ t('nav.logout') }}
        </button>
        <RouterLink
          v-else-if="!loggedIn"
          to="/login"
          class="btn btn-primary btn-sm whitespace-nowrap"
        >
          {{ t('nav.login') }}
        </RouterLink>
      </div>
    </div>
  </header>
</template>