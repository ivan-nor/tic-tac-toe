import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createStore } from 'vuex'
import { AxiosError, type AxiosResponse } from 'axios'
import gamesModule from '../games.module'
import { http } from '@/services/http'
import { showError } from '@/services/appToast'
import { Cell } from '@/model/board.model'
import type { Game } from '@/model/game.model'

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
const showErrorMock = vi.mocked(showError)

const sampleGame: Game = {
  uuid: 'g-1',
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

function makeStore(login: string | null = 'alice') {
  return createStore({
    modules: {
      auth: {
        namespaced: true,
        state: { currentLogin: login },
      },
      games: gamesModule,
    },
  })
}

describe('games.module (FU-13, FU-14)', () => {
  beforeEach(() => {
    getMock.mockReset()
    postMock.mockReset()
    showErrorMock.mockReset()
  })

  it('FU-13 loadGames: нет login → reset', async () => {
    const store = makeStore(null)
    store.commit('games/setItems', [sampleGame])
    await store.dispatch('games/loadGames')
    expect(store.state.games.items).toEqual([])
    expect(getMock).not.toHaveBeenCalled()
  })

  it('FU-13 loadGames: успех → items', async () => {
    getMock.mockResolvedValueOnce({
      data: [
        {
          uuid: 'g-1',
          board: sampleGame.board,
          creatorId: 'c',
          creatorLogin: 'alice',
          opponentId: null,
          opponentLogin: null,
          vsComputer: false,
        },
      ],
    })
    const store = makeStore('alice')
    await store.dispatch('games/loadGames')
    expect(store.state.games.items).toHaveLength(1)
    expect(store.state.games.listLoading).toBe(false)
  })

  it('FU-13 loadGames: ошибка → error + toast games-list', async () => {
    const error = new AxiosError('fail')
    error.response = { status: 400, data: { message: 'LoginRequired' } } as AxiosResponse
    getMock.mockRejectedValueOnce(error)
    const store = makeStore('alice')
    await store.dispatch('games/loadGames')
    expect(store.state.games.error).toBe('Требуется логин')
    expect(showErrorMock).toHaveBeenCalledWith('Требуется логин', 'games-list')
    expect(store.state.games.listLoading).toBe(false)
  })

  it('FU-14 joinFromList: нет login → null', async () => {
    const store = makeStore(null)
    await expect(store.dispatch('games/joinFromList', sampleGame)).resolves.toBeNull()
  })

  it('FU-14 joinFromList: уже участник → без запроса', async () => {
    const store = makeStore('alice')
    await expect(store.dispatch('games/joinFromList', sampleGame)).resolves.toEqual(sampleGame)
    expect(postMock).not.toHaveBeenCalled()
  })

  it('FU-14 joinFromList: не joinable → toast', async () => {
    const store = makeStore('bob')
    const busy = { ...sampleGame, opponentId: 'x' }
    await expect(store.dispatch('games/joinFromList', busy)).resolves.toBeNull()
    expect(showErrorMock).toHaveBeenCalledWith('В эту партию нельзя войти')
    expect(store.state.games.joiningUuid).toBeNull()
  })

  it('FU-14 joinFromList: успех и ошибка API', async () => {
    const store = makeStore('bob')
    postMock.mockResolvedValueOnce({
      data: {
        ...sampleGame,
        opponentId: 'bob-id',
        opponentLogin: 'bob',
      },
    })
    await expect(store.dispatch('games/joinFromList', sampleGame)).resolves.toEqual({
      ...sampleGame,
      opponentLogin: 'bob',
    })
    expect(store.state.games.joiningUuid).toBeNull()

    postMock.mockRejectedValueOnce(
      (() => {
        const e = new AxiosError('join fail')
        e.response = { status: 400, data: { message: 'GameNotJoinable' } } as AxiosResponse
        return e
      })(),
    )
    await expect(store.dispatch('games/joinFromList', sampleGame)).resolves.toBeNull()
    expect(store.state.games.joiningUuid).toBeNull()
  })
})