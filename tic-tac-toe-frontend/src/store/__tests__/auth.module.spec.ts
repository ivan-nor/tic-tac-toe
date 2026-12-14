import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createStore } from 'vuex'
import { AxiosError, type AxiosResponse } from 'axios'
import authModule from '../auth.module'
import { loadSession } from '../auth.storage'
import { http } from '@/services/http'

vi.mock('@/services/http', () => ({
  http: {
    post: vi.fn<
      (url: string, data?: unknown) => Promise<{ data: unknown }>
    >(),
  },
}))

const postMock = vi.mocked(http.post)

function makeStore() {
  return createStore({
    modules: {
      auth: authModule,
      games: {
        namespaced: true,
        actions: {
          clear: vi.fn<() => Promise<void>>(),
        },
      },
    },
  })
}

describe('auth.module (FU-12)', () => {
  beforeEach(() => {
    sessionStorage.clear()
    postMock.mockReset()
  })

  it('getter loggedIn', () => {
    const store = makeStore()
    expect(store.getters['auth/loggedIn']).toBe(false)
    store.commit('auth/setSession', { login: 'a', password: 'p' })
    expect(store.getters['auth/loggedIn']).toBe(true)
  })

  it('register: успех → true', async () => {
    postMock.mockResolvedValueOnce({ data: { login: 'alice' } })
    const store = makeStore()
    await expect(
      store.dispatch('auth/register', { login: 'alice', password: 'secret' }),
    ).resolves.toBe(true)
    expect(postMock).toHaveBeenCalledWith('/auth/register', {
      login: 'alice',
      password: 'secret',
    })
  })

  it('register: 409 → false', async () => {
    const error = new AxiosError('conflict')
    error.response = { status: 409 } as AxiosResponse
    postMock.mockRejectedValueOnce(error)
    const store = makeStore()
    await expect(
      store.dispatch('auth/register', { login: 'dup', password: 'x' }),
    ).resolves.toBe(false)
  })

  it('login: успех → сессия в storage', async () => {
    postMock.mockResolvedValueOnce({ data: { login: 'bob' } })
    const store = makeStore()
    await expect(
      store.dispatch('auth/login', { login: 'bob', password: 'pw' }),
    ).resolves.toBe(true)
    expect(store.state.auth.currentLogin).toBe('bob')
    expect(loadSession()).toEqual({ login: 'bob', password: 'pw' })
  })

  it('login: 401 → false, сессии нет', async () => {
    const error = new AxiosError('unauthorized')
    error.response = { status: 401 } as AxiosResponse
    postMock.mockRejectedValueOnce(error)
    const store = makeStore()
    await expect(
      store.dispatch('auth/login', { login: 'bob', password: 'bad' }),
    ).resolves.toBe(false)
    expect(loadSession()).toBeNull()
  })

  it('logout → clearSession', async () => {
    const store = makeStore()
    store.commit('auth/setSession', { login: 'c', password: 'p' })
    await store.dispatch('auth/logout')
    expect(store.state.auth.currentLogin).toBeNull()
    expect(loadSession()).toBeNull()
  })
})
