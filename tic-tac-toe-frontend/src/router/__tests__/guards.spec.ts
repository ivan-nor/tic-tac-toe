import { describe, it, expect, beforeEach } from 'vitest'
import store from '@/store'
import { requireAuth, requireGuest } from '../guards'

describe('router guards (FU-16, FU-17)', () => {
  beforeEach(() => {
    sessionStorage.clear()
    store.commit('auth/clearSession')
  })

  it('requireAuth: гость → home с redirect', () => {
    const result = requireAuth(
      { fullPath: '/games' } as Parameters<typeof requireAuth>[0],
      {} as Parameters<typeof requireAuth>[1],
      {} as Parameters<typeof requireAuth>[2],
    )
    expect(result).toEqual({ name: 'home', query: { redirect: '/games' } })
  })

  it('requireAuth: авторизован → true', () => {
    store.commit('auth/setSession', { login: 'u', password: 'p' })
    const result = requireAuth(
      { fullPath: '/games' } as Parameters<typeof requireAuth>[0],
      {} as Parameters<typeof requireAuth>[1],
      {} as Parameters<typeof requireAuth>[2],
    )
    expect(result).toBe(true)
  })

  it('requireGuest: гость → true', () => {
    expect(requireGuest({} as never, {} as never, {} as never)).toBe(true)
  })

  it('requireGuest: авторизован → /games', () => {
    store.commit('auth/setSession', { login: 'u', password: 'p' })
    expect(requireGuest({} as never, {} as never, {} as never)).toEqual({
      path: '/games',
    })
  })
})
