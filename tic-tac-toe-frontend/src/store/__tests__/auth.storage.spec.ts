import { describe, it, expect, beforeEach } from 'vitest'
import {
  SESSION_KEY,
  clearStoredSession,
  getBasicAuthHeader,
  loadSession,
  resolveSessionLogin,
  saveSession,
} from '../auth.storage'

describe('auth.storage (FU-11)', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('loadSession: пусто → null', () => {
    expect(loadSession()).toBeNull()
  })

  it('saveSession / loadSession: валидный JSON', () => {
    saveSession({ login: 'alice', password: 'secret' })
    expect(loadSession()).toEqual({ login: 'alice', password: 'secret' })
    expect(resolveSessionLogin()).toBe('alice')
  })

  it('loadSession: битый JSON → null и ключ удалён', () => {
    sessionStorage.setItem(SESSION_KEY, 'not-json')
    expect(loadSession()).toBeNull()
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull()
  })

  it('getBasicAuthHeader без сессии → null', () => {
    expect(getBasicAuthHeader()).toBeNull()
  })

  it('getBasicAuthHeader с сессией → Basic', () => {
    saveSession({ login: 'bob', password: 'p' })
    const header = getBasicAuthHeader()
    expect(header).toBe(`Basic ${btoa('bob:p')}`)
  })

  it('clearStoredSession очищает сессию', () => {
    saveSession({ login: 'x', password: 'y' })
    clearStoredSession()
    expect(loadSession()).toBeNull()
  })
})
