import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createStore } from 'vuex'
import { createRouter, createMemoryHistory } from 'vue-router'
import CreateGameView from '../CreateGameView.vue'
import authModule from '@/store/auth.module'
import gamesModule from '@/store/games.module'
import { AxiosError, type AxiosResponse } from 'axios'
import { http } from '@/services/http'
import { showError } from '@/services/appToast'
import { Cell } from '@/model/board.model'

vi.mock('@/services/http', () => ({
  http: {
    post: vi.fn<
      (url: string, data?: unknown) => Promise<{ data: unknown }>
    >(),
  },
}))

vi.mock('@/services/appToast', () => ({
  showError: vi.fn<(message: string, toastId?: string) => void>(),
}))

const postMock = vi.mocked(http.post)

async function mountCreate() {
  const store = createStore({
    modules: {
      auth: authModule,
      games: gamesModule,
    },
  })
  store.commit('auth/setSession', { login: 'alice', password: 'p' })

  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/create-game', name: 'create-game', component: CreateGameView },
      { path: '/game/:uuid', name: 'game', component: { template: '<div />' } },
    ],
  })
  await router.push('/create-game')
  await router.isReady()

  const wrapper = mount(CreateGameView, {
    global: { plugins: [store, router] },
  })
  return { wrapper, router }
}

describe('CreateGameView (FI-12, FI-13)', () => {
  beforeEach(() => {
    postMock.mockReset()
  })

  it('FI-12: vs computer → createGame → push game', async () => {
    postMock.mockResolvedValueOnce({
      data: {
        uuid: 'bot-game',
        board: [
          [Cell.Empty, Cell.Empty, Cell.Empty],
          [Cell.Empty, Cell.Empty, Cell.Empty],
          [Cell.Empty, Cell.Empty, Cell.Empty],
        ],
        creatorId: 'c',
        creatorLogin: 'alice',
        opponentId: 'bot',
        opponentLogin: 'Computer',
        vsComputer: true,
      },
    })
    const { wrapper, router } = await mountCreate()
    const vsBot = wrapper
      .findAll('button')
      .find((b) => b.text().includes('С компьютером'))
    await vsBot!.trigger('click')
    await flushPromises()
    expect(postMock).toHaveBeenCalledWith('/game', {
      login: 'alice',
      vsComputer: true,
    })
    expect(router.currentRoute.value.params.uuid).toBe('bot-game')
  })

  it('FI-13: ошибка API → toast, loading снят', async () => {
    const error = new AxiosError('bad request')
    error.response = {
      status: 400,
      data: { message: 'VsComputerRequired' },
    } as AxiosResponse
    postMock.mockRejectedValueOnce(error)
    const { wrapper } = await mountCreate()
    const vsHuman = wrapper
      .findAll('button')
      .find((b) => b.text().includes('С человеком'))
    await vsHuman!.trigger('click')
    await flushPromises()
    expect(showError).toHaveBeenCalledWith(
      'Укажите, игра с компьютером или нет',
    )
    expect(wrapper.find('.loading-spinner').exists()).toBe(false)
  })
})