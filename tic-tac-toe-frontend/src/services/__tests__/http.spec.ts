import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getBasicAuthHeader } from '@/store/auth.storage'

vi.mock('@/store/auth.storage', () => ({
  getBasicAuthHeader: vi.fn<() => string | null>(),
}))

const getHeaderMock = vi.mocked(getBasicAuthHeader)

describe('http client', () => {
  beforeEach(() => {
    getHeaderMock.mockReset()
  })

  it('request interceptor: добавляет Authorization при сессии', async () => {
    getHeaderMock.mockReturnValue('Basic dXNlcjpwYXNz')
    const { http } = await import('../http')

    let authHeader: string | undefined
    await http.get('/game', {
      adapter: (config) => {
        authHeader = config.headers.Authorization as string | undefined
        return Promise.resolve({
          data: [],
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        })
      },
    })

    expect(authHeader).toBe('Basic dXNlcjpwYXNz')
  })

  it('request interceptor: без сессии — без Authorization', async () => {
    getHeaderMock.mockReturnValue(null)
    const { http } = await import('../http')

    let authHeader: string | undefined
    await http.get('/game', {
      adapter: (config) => {
        authHeader = config.headers.Authorization as string | undefined
        return Promise.resolve({
          data: [],
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        })
      },
    })

    expect(authHeader).toBeUndefined()
  })
})