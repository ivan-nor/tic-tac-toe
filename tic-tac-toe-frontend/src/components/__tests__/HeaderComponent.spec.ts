import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createStore } from 'vuex'
import HeaderComponent from '../HeaderComponent.vue'
import authModule from '@/store/auth.module'
import gamesModule from '@/store/games.module'

function createTestRouter(initial: string) {
  return createRouter({
    history: createMemoryHistory(initial),
    routes: [
      { path: '/', name: 'home', component: { template: '<div />' } },
      { path: '/games', name: 'games', component: { template: '<div />' } },
      {
        path: '/create-game',
        name: 'create-game',
        component: { template: '<div />' },
      },
      { path: '/login', name: 'login', component: { template: '<div />' } },
    ],
  })
}

async function mountHeader(routePath: string, loggedIn: boolean) {
  const router = createTestRouter(routePath)
  await router.push(routePath)
  await router.isReady()

  const store = createStore({
    modules: {
      auth: authModule,
      games: gamesModule,
    },
  })
  if (loggedIn) {
    store.commit('auth/setSession', { login: 'alice', password: 'secret' })
  }

  const pushSpy = vi.spyOn(router, 'push')

  const wrapper = mount(HeaderComponent, {
    global: { plugins: [store, router] },
  })

  return { wrapper, router, pushSpy }
}

describe('HeaderComponent (FI-21, FI-22)', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('FI-21: гость — нет ссылок на игры, есть «Войти»', async () => {
    const { wrapper } = await mountHeader('/', false)

    expect(wrapper.find('a[href="/games"]').exists()).toBe(false)
    expect(wrapper.find('a[href="/create-game"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="header-auth-action"]').text()).toContain('Войти')
  })

  it('FI-21: авторизован — ссылки «Игры» и «Создать игру»', async () => {
    const { wrapper } = await mountHeader('/', true)

    expect(wrapper.find('a[href="/games"]').exists()).toBe(true)
    expect(wrapper.find('a[href="/create-game"]').exists()).toBe(true)
  })

  it('FI-21: на странице «Игры» logout в header скрыт', async () => {
    const { wrapper } = await mountHeader('/games', true)

    const logoutInHeader = wrapper
      .findAll('button')
      .some((b) => b.text() === 'Выйти')
    expect(logoutInHeader).toBe(false)
  })

  it('FI-22: logout из header → переход на login', async () => {
    const { wrapper, pushSpy } = await mountHeader('/create-game', true)

    const logoutBtn = wrapper
      .findAll('button')
      .find((b) => b.text() === 'Выйти')
    expect(logoutBtn).toBeDefined()

    await logoutBtn!.trigger('click')
    await flushPromises()

    expect(pushSpy).toHaveBeenCalledWith({ name: 'login' })
    expect(sessionStorage.getItem('session')).toBeNull()
  })
})