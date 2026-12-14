<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import UserAvatar from './UserAvatar.vue'
import TicTacToeLogo from './TicTacToeLogo.vue'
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

function navLinkClass(active: boolean) {
  return active
    ? 'font-bold text-primary decoration-primary underline decoration-2 underline-offset-4'
    : 'font-semibold opacity-90 hover:text-primary hover:opacity-100'
}

async function onLogout() {
  closeMobileMenu()
  await logout()
  await router.push({ name: 'login' })
}

function onLocaleClick(locale: AppLocale) {
  switchLocale(locale)
}

const themeIsLight = ref(false)

function syncThemeFromDom() {
  const el = document.getElementById('app-theme-toggle')
  if (el instanceof HTMLInputElement) {
    themeIsLight.value = el.checked
  }
}

function toggleTheme() {
  const el = document.getElementById('app-theme-toggle')
  if (el instanceof HTMLInputElement) {
    el.checked = !el.checked
    themeIsLight.value = el.checked
  }
}

const mobileMenuRef = ref<HTMLElement | null>(null)

function closeMobileMenu() {
  mobileMenuRef.value
    ?.querySelectorAll<HTMLElement>('[tabindex="0"]')
    .forEach((el) => el.blur())
}

watch(() => route.fullPath, () => {
  closeMobileMenu()
})

onMounted(() => {
  syncThemeFromDom()
})
</script>

<template>
  <header class="navbar navbar-game relative z-10 min-h-14 border-b px-2 sm:px-4 lg:px-6">
    <div
      ref="mobileMenuRef"
      class="dropdown dropdown-start dropdown-bottom header-mobile-menu absolute top-1/2 left-2 z-30 -translate-y-1/2 lg:hidden"
    >
      <div
        tabindex="0"
        role="button"
        class="btn btn-ghost btn-square"
        :aria-label="t('nav.menu')"
      >
        <img
          src="@/assets/menu.svg"
          alt=""
          class="header-icon h-5 w-5"
          aria-hidden="true"
        />
      </div>
      <div
        tabindex="0"
        class="dropdown-content menu menu-sm bg-base-100 rounded-box z-[100] mt-2 w-[min(16rem,calc(100vw-1.5rem))] p-2 shadow-lg"
      >
          <ul>
            <li>
              <RouterLink
                to="/"
                :class="navLinkClass(route.name === 'home')"
                @click="closeMobileMenu"
              >
                {{ t('nav.home') }}
              </RouterLink>
            </li>
            <template v-if="loggedIn">
              <li>
                <RouterLink
                  to="/games"
                  :class="navLinkClass(route.name === 'games')"
                  @click="closeMobileMenu"
                >
                  {{ t('nav.games') }}
                </RouterLink>
              </li>
              <li>
                <RouterLink
                  to="/create-game"
                  :class="navLinkClass(route.name === 'create-game')"
                  @click="closeMobileMenu"
                >
                  {{ t('nav.createGame') }}
                </RouterLink>
              </li>
            </template>
          </ul>

          <div class="divider my-1"></div>

          <div
            class="locale-switch mx-2 inline-flex w-[calc(100%-1rem)] justify-center gap-0.5 rounded-[var(--radius-field)] bg-base-200 p-0.5 ring-1 ring-base-content/20"
            role="group"
            :aria-label="t('nav.language')"
          >
            <button
              type="button"
              class="locale-switch-btn flex-1"
              :class="
                currentLocale === 'ru'
                  ? 'locale-switch-active bg-base-100 text-base-content'
                  : 'bg-transparent text-base-content/65'
              "
              @click="onLocaleClick('ru')"
            >
              RU
            </button>
            <button
              type="button"
              class="locale-switch-btn flex-1"
              :class="
                currentLocale === 'en'
                  ? 'locale-switch-active bg-base-100 text-base-content'
                  : 'bg-transparent text-base-content/65'
              "
              @click="onLocaleClick('en')"
            >
              EN
            </button>
          </div>

          <div
            class="mt-3 flex items-center justify-between gap-2 border-t border-base-content/10 pt-3"
          >
            <button
              type="button"
              class="btn btn-ghost btn-sm btn-square header-toolbar-btn shrink-0 -ml-1"
              :aria-label="t('nav.themeToggle')"
              @click="toggleTheme"
            >
              <img
                v-show="!themeIsLight"
                src="@/assets/moon.svg"
                alt=""
                class="header-icon header-toolbar-icon"
                aria-hidden="true"
              />
              <img
                v-show="themeIsLight"
                src="@/assets/sun.svg"
                alt=""
                class="header-icon header-toolbar-icon"
                aria-hidden="true"
              />
            </button>

            <button
              v-if="showHeaderLogout"
              type="button"
              class="btn btn-ghost btn-sm text-error shrink-0 whitespace-nowrap"
              @click="onLogout"
            >
              {{ t('nav.logout') }}
            </button>
            <RouterLink
              v-else-if="!loggedIn"
              to="/login"
              class="btn btn-primary btn-sm btn-back shrink-0 border-2 px-3"
              @click="closeMobileMenu"
            >
              <img
                src="@/assets/user-avatar.svg"
                alt=""
                class="header-icon header-toolbar-icon brightness-0 invert"
                aria-hidden="true"
              />
              <span class="btn-back-label">{{ t('nav.login') }}</span>
            </RouterLink>
          </div>
      </div>
    </div>

    <RouterLink
      to="/"
      class="absolute top-1/2 left-1/2 z-20 inline-flex max-w-[calc(100%-4.5rem)] -translate-x-1/2 -translate-y-1/2 cursor-pointer justify-center text-base-content lg:hidden"
      :aria-label="t('nav.home')"
    >
      <TicTacToeLogo compact />
    </RouterLink>

    <div class="navbar-start hidden min-w-0 gap-2 lg:flex">
      <RouterLink
        to="/"
        class="inline-flex shrink-0 cursor-pointer items-center text-base-content"
        :aria-label="t('nav.home')"
      >
        <TicTacToeLogo compact />
      </RouterLink>

      <nav class="menu menu-horizontal gap-1 px-1">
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

    <div class="grow lg:hidden" aria-hidden="true" />

    <div class="navbar-end hidden min-h-10 shrink-0 items-center gap-1 sm:gap-2 lg:flex">
      <div
        v-if="loggedIn"
        class="header-user-block hidden max-w-[9rem] gap-1.5 lg:flex xl:max-w-[11rem]"
      >
        <UserAvatar class="header-toolbar-icon shrink-0 cursor-default" />
        <span
          v-if="currentLogin"
          class="truncate text-sm font-semibold"
          :title="currentLogin"
        >
          {{ currentLogin }}
        </span>
      </div>

      <div
        class="locale-switch inline-flex shrink-0 gap-0.5 rounded-[var(--radius-field)] bg-base-200 p-0.5 ring-1 ring-base-content/20"
        role="group"
        :aria-label="t('nav.language')"
      >
        <button
          type="button"
          class="locale-switch-btn"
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
          class="locale-switch-btn"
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
        class="btn btn-ghost btn-sm btn-square header-toolbar-btn swap swap-rotate shrink-0 cursor-pointer border-0 p-0 shadow-none"
      >
        <input
          id="app-theme-toggle"
          type="checkbox"
          class="theme-controller"
          value="light"
          :aria-label="t('nav.themeToggle')"
          @change="syncThemeFromDom"
        />
        <img
          src="@/assets/moon.svg"
          alt=""
          class="header-icon header-toolbar-icon swap-off"
        />
        <img
          src="@/assets/sun.svg"
          alt=""
          class="header-icon header-toolbar-icon swap-on"
        />
      </label>

      <div
        class="flex min-w-[5.25rem] shrink-0 items-center justify-end"
        data-testid="header-auth-action"
      >
        <button
          v-if="showHeaderLogout"
          type="button"
          class="btn btn-outline btn-error btn-sm border-2 whitespace-nowrap"
          @click="onLogout"
        >
          {{ t('nav.logout') }}
        </button>
        <RouterLink
          v-else-if="!loggedIn"
          to="/login"
          class="btn btn-primary btn-sm btn-back header-auth-btn shrink-0 border-2 px-2 sm:px-3"
        >
          <img
            src="@/assets/user-avatar.svg"
            alt=""
            class="header-icon header-toolbar-icon brightness-0 invert"
            aria-hidden="true"
          />
          <span class="btn-back-label">{{ t('nav.login') }}</span>
        </RouterLink>
      </div>
    </div>
  </header>
</template>