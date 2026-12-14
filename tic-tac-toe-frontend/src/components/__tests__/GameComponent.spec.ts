import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { AxiosError, type AxiosResponse } from 'axios'
import { mount, flushPromises } from '@vue/test-utils'
import { createStore } from 'vuex'
import GameComponent from '../GameComponent.vue'
import authModule from '@/store/auth.module'
import { Cell } from '@/model/board.model'
import type { Game } from '@/model/game.model'
import * as gameService from '@/services/game.service'

vi.mock('@/services/appToast', () => ({
  showError: vi.fn<(message: string, toastId?: string) => void>(),
}))

const fetchGameMock = vi.spyOn(gameService, 'fetchGame')
const playTurnMock = vi.spyOn(gameService, 'playTurn')

const emptyBoard = [
  [Cell.Empty, Cell.Empty, Cell.Empty],
  [Cell.Empty, Cell.Empty, Cell.Empty],
  [Cell.Empty, Cell.Empty, Cell.Empty],
] as const

function apiGame(overrides: Partial<Game> = {}) {
  return {
    uuid: 'game-uuid',
    board: emptyBoard.map((r) => [...r]),
    creatorId: 'c',
    creatorLogin: 'alice',
    opponentId: 'o',
    opponentLogin: 'bob',
    vsComputer: false,
    ...overrides,
  }
}

function mountGame(uuid = 'game-uuid', login = 'alice') {
  const store = createStore({
    modules: {
      auth: authModule,
      games: { namespaced: true },
    },
  })
  store.commit('auth/setSession', { login, password: 'p' })
  return mount(GameComponent, {
    props: { uuid },
    global: { plugins: [store] },
  })
}

describe('GameComponent (FI-14…FI-20)', () => {
  beforeEach(() => {
    fetchGameMock.mockReset()
    playTurnMock.mockReset()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('FI-14: initial fetchGame и доска', async () => {
    fetchGameMock.mockResolvedValue(apiGame())
    const wrapper = mountGame()
    await flushPromises()
    expect(fetchGameMock).toHaveBeenCalledWith('game-uuid', 'alice')
    expect(wrapper.findAll('.grid-cols-3 button')).toHaveLength(9)
    expect(wrapper.text()).toContain('alice')
  })

  it('FI-15: клик в MyTurn → playTurn', async () => {
    fetchGameMock.mockResolvedValue(apiGame())
    playTurnMock.mockResolvedValue(
      apiGame({
        board: [
          [Cell.Player1, Cell.Empty, Cell.Empty],
          [Cell.Empty, Cell.Empty, Cell.Empty],
          [Cell.Empty, Cell.Empty, Cell.Empty],
        ],
      }),
    )
    const wrapper = mountGame()
    await flushPromises()
    const cell = wrapper.findAll('.grid-cols-3 button')[0]
    await cell!.trigger('click')
    await flushPromises()
    expect(playTurnMock).toHaveBeenCalled()
  })

  it('FI-15: ошибка playTurn → toast', async () => {
    fetchGameMock.mockResolvedValue(apiGame())
    const moveError = new AxiosError('bad move')
    moveError.response = {
      status: 400,
      data: { message: 'InvalidMove' },
    } as AxiosResponse
    playTurnMock.mockRejectedValueOnce(moveError)
    const { showError } = await import('@/services/appToast')
    const wrapper = mountGame()
    await flushPromises()
    const cell = wrapper.findAll('.grid-cols-3 button')[0]!
    await cell.trigger('click')
    await flushPromises()
    expect(playTurnMock).toHaveBeenCalled()
    expect(showError).toHaveBeenCalledWith('Недопустимый ход')
  })

  it('FI-16: OpponentTurn — playTurn не вызывается', async () => {
    fetchGameMock.mockResolvedValue(
      apiGame({
        board: [
          [Cell.Player1, Cell.Empty, Cell.Empty],
          [Cell.Empty, Cell.Empty, Cell.Empty],
          [Cell.Empty, Cell.Empty, Cell.Empty],
        ],
      }),
    )
    const wrapper = mountGame('game-uuid', 'alice')
    await flushPromises()
    expect(wrapper.text()).toContain('Ход соперника')
    const cell = wrapper.findAll('.grid-cols-3 button')[1]!
    expect((cell.element as HTMLButtonElement).disabled).toBe(true)
    await cell.trigger('click')
    expect(playTurnMock).not.toHaveBeenCalled()
  })

  it('FI-17: polling без loading; ошибка poll → toast game-poll', async () => {
    const pollError = new AxiosError('not found')
    pollError.response = {
      status: 404,
      data: { message: 'GameNotFound' },
    } as AxiosResponse
    fetchGameMock.mockResolvedValueOnce(apiGame()).mockRejectedValueOnce(pollError)
    const { showError } = await import('@/services/appToast')
    mountGame()
    await flushPromises()
    await vi.advanceTimersByTimeAsync(1000)
    await flushPromises()
    expect(showError).toHaveBeenCalledWith('Игра не найдена', 'game-poll')
  })

  it('FI-18: unmount останавливает polling', async () => {
    fetchGameMock.mockResolvedValue(apiGame())
    const wrapper = mountGame()
    await flushPromises()
    wrapper.unmount()
    const callsBefore = fetchGameMock.mock.calls.length
    await vi.advanceTimersByTimeAsync(3000)
    expect(fetchGameMock.mock.calls.length).toBe(callsBefore)
  })

  it('FI-19: модалка при переходе в Victory', async () => {
    fetchGameMock.mockResolvedValueOnce(apiGame())
    playTurnMock.mockResolvedValueOnce(
      apiGame({
        board: [
          [Cell.Player1, Cell.Player1, Cell.Player1],
          [Cell.Player2, Cell.Empty, Cell.Empty],
          [Cell.Empty, Cell.Player2, Cell.Empty],
        ],
      }),
    )
    const wrapper = mountGame()
    await flushPromises()
    const cell = wrapper.findAll('.grid-cols-3 button').find((b) => !b.attributes('disabled'))
    await cell!.trigger('click')
    await flushPromises()
    const dialog = wrapper.find('dialog.modal-open')
    expect(dialog.exists()).toBe(true)
    expect(dialog.text()).toContain('Победа')
    expect(wrapper.find('svg.text-success line').exists()).toBe(true)
    await dialog.get('button').trigger('click')
    expect(wrapper.find('dialog.modal-open').exists()).toBe(false)
  })

  it('FI-20: завершённая игра сразу показывает модалку', async () => {
    fetchGameMock.mockResolvedValue(
      apiGame({
        board: [
          [Cell.Player1, Cell.Player1, Cell.Player1],
          [Cell.Player2, Cell.Player2, Cell.Empty],
          [Cell.Empty, Cell.Empty, Cell.Player2],
        ],
      }),
    )
    const wrapper = mountGame()
    await flushPromises()
    expect(wrapper.find('dialog.modal-open').text()).toContain('Победа')
    const winSvg = wrapper.find('svg.text-success line')
    expect(winSvg.exists()).toBe(true)
  })

  it('поражение — линия победы соперника (error)', async () => {
    fetchGameMock.mockResolvedValue(
      apiGame({
        board: [
          [Cell.Player2, Cell.Player2, Cell.Player2],
          [Cell.Player1, Cell.Player1, Cell.Empty],
          [Cell.Empty, Cell.Empty, Cell.Empty],
        ],
      }),
    )
    const wrapper = mountGame()
    await flushPromises()
    expect(wrapper.text()).toContain('Поражение')
    expect(wrapper.find('svg.text-error line').exists()).toBe(true)
  })

  it('ход в процессе — без линии победы', async () => {
    fetchGameMock.mockResolvedValue(apiGame())
    const wrapper = mountGame()
    await flushPromises()
    expect(wrapper.find('svg line').exists()).toBe(false)
  })

  it('ошибка начальной загрузки игры → toast game-fetch', async () => {
    const fetchError = new AxiosError('not found')
    fetchError.response = {
      status: 404,
      data: { message: 'GameNotFound' },
    } as AxiosResponse
    fetchGameMock.mockRejectedValueOnce(fetchError)
    const { showError } = await import('@/services/appToast')
    mountGame()
    await flushPromises()
    expect(showError).toHaveBeenCalledWith('Игра не найдена', 'game-fetch')
  })

  it('FI-16: победа — клик по доске не вызывает playTurn', async () => {
    fetchGameMock.mockResolvedValue(
      apiGame({
        board: [
          [Cell.Player1, Cell.Player1, Cell.Player1],
          [Cell.Player2, Cell.Player2, Cell.Empty],
          [Cell.Empty, Cell.Empty, Cell.Player2],
        ],
      }),
    )
    const wrapper = mountGame()
    await flushPromises()
    const cells = wrapper.findAll('.grid-cols-3 button')
    for (const cell of cells) {
      expect((cell.element as HTMLButtonElement).disabled).toBe(true)
    }
    await cells[4]!.trigger('click')
    expect(playTurnMock).not.toHaveBeenCalled()
  })

  it('FI-16: ничья — доска disabled, playTurn не вызывается', async () => {
    fetchGameMock.mockResolvedValue(
      apiGame({
        board: [
          [Cell.Player1, Cell.Player2, Cell.Player1],
          [Cell.Player2, Cell.Player1, Cell.Player2],
          [Cell.Player2, Cell.Player1, Cell.Player2],
        ],
      }),
    )
    const wrapper = mountGame()
    await flushPromises()
    expect(wrapper.find('dialog.modal-open').text()).toContain('Ничья')
    const cell = wrapper.findAll('.grid-cols-3 button')[0]!
    expect((cell.element as HTMLButtonElement).disabled).toBe(true)
    await cell.trigger('click')
    expect(playTurnMock).not.toHaveBeenCalled()
  })
})