import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createStore } from 'vuex'
import { createRouter, createMemoryHistory } from 'vue-router'
import GamesView from '../GamesView.vue'
import authModule from '@/store/auth.module'
import gamesModule from '@/store/games.module'
import { http } from '@/services/http'
import { showError } from '@/services/appToast'
import { Cell } from '@/model/board.model'

vi.mock('@/services/http', () => ({
  http: {
    get: vi.fn<
      (url: string, config?: unknown) => Promise<{ data: unknown }>
    >(),
    post: vi.fn<
      (url: string, data?: unknown) => Promise<{ data: unknown }>
    >(),
  },
}))

vi.mock('@/services/appToast', () => ({
  showError: vi.fn<(message: string, toastId?: string) => void>(),
}))

const getMock = vi.mocked(http.get)
const postMock = vi.mocked(http.post)

const dto = {
  uuid: 'join-me',
  board: [
    [Cell.Empty, Cell.Empty, Cell.Empty],
    [Cell.Empty, Cell.Empty, Cell.Empty],
    [Cell.Empty, Cell.Empty, Cell.Empty],
  ],
  creatorId: 'c',
  creatorLogin: 'alice',
  opponentId: null,
  opponentLogin: null,
  vsComputer: false,
}

async function mountGames(loggedInAs: string | null) {
  const store = createStore({
    modules: {
      auth: authModule,
      games: gamesModule,
    },
  })
  if (loggedInAs) {
    store.commit('auth/setSession', { login: loggedInAs, password: 'p' })
  }

  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/games', name: 'games', component: GamesView },
      { path: '/game/:uuid', name: 'game', component: { template: '<div />' } },
      { path: '/login', name: 'login', component: { template: '<div />' } },
    ],
  })
  await router.push('/games')
  await router.isReady()

  const wrapper = mount(GamesView, {
    global: {
      plugins: [store, router],
    },
  })
  await flushPromises()
  return { wrapper, store, router }
}

describe('GamesView integration (FI-09…FI-11)', () => {
  beforeEach(() => {
    getMock.mockReset()
    postMock.mockReset()
  })

  it('FI-09: mount → loadGames, список и spinner', async () => {
    getMock.mockImplementation(
      () =>
        new Promise((resolve) => {
          setTimeout(
            () =>
              resolve({
                data: [dto],
              }),
            20,
          )
        }),
    )
    const { wrapper } = await mountGames('alice')
    expect(wrapper.find('.loading-spinner').exists()).toBe(true)
    await flushPromises()
    await vi.waitFor(() => expect(wrapper.text()).toContain('join-me'))
    expect(getMock).toHaveBeenCalled()
  })

  it('FI-10: join → переход на game; ошибка join → toast', async () => {
    getMock.mockResolvedValue({ data: [dto] })
    postMock.mockResolvedValueOnce({
      data: { ...dto, opponentId: 'b', opponentLogin: 'bob' },
    })
    const { wrapper, router } = await mountGames('bob')
    await wrapper.get('button.game-list-item').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('game')

    getMock.mockResolvedValue({ data: [dto] })
    postMock.mockRejectedValueOnce({
      response: { status: 400, data: { message: 'GameNotJoinable' } },
    })
    const { wrapper: w2 } = await mountGames('bob')
    await w2.get('button.game-list-item').trigger('click')
    await flushPromises()
    expect(showError).toHaveBeenCalled()
  })

  it('FI-11: logout → /login', async () => {
    getMock.mockResolvedValue({ data: [] })
    const { wrapper, router } = await mountGames('alice')
    const logoutBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Выйти'))
    expect(logoutBtn).toBeDefined()
    await logoutBtn!.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('login')
  })
})
