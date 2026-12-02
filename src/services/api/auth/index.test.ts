import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  AxiosError,
  AxiosHeaders,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { apiClient } from '../axios'
import { admin, login, refresh, restore, session } from './index'

const tokens = {
  access_token: 'access-only-memory',
  csrf_token: 'csrf',
  token_type: 'Bearer',
  expires_in: 900,
  session_expires_at: '2030-01-01T00:00:00Z',
}
function result(
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown,
): AxiosResponse {
  return { config, status, data, statusText: '', headers: new AxiosHeaders() }
}
beforeEach(() => {
  session.access = ''
  session.csrf = ''
  session.expiresAt = 0
  session.state = 'login'
  session.notice = ''
  Object.defineProperty(navigator, 'locks', {
    configurable: true,
    value: {
      request: async (_: string, __: object, fn: () => Promise<unknown>) =>
        fn(),
    },
  })
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { setItem: vi.fn() },
  })
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: { setItem: vi.fn() },
  })
})
describe('browser authentication', () => {
  it('holds access only in memory and reads CSRF inside the lock', async () => {
    const calls: string[] = []
    apiClient.defaults.adapter = async (config) => {
      calls.push(config.url!)
      expect(config.baseURL).toBe('/api')
      expect(config.fetchOptions).toMatchObject({
        credentials: 'same-origin',
        cache: 'no-store',
      })
      if (config.url?.endsWith('/csrf'))
        return result(config, 200, { csrf_token: 'latest' })
      expect(config.headers.get('X-CSRF-Token')).toBe('latest')
      return result(config, 200, tokens)
    }
    await refresh()
    expect(calls).toEqual(['/auth/csrf', '/auth/refresh'])
    expect(session.access).toBe(tokens.access_token)
    expect(localStorage.setItem).not.toHaveBeenCalled()
    expect(sessionStorage.setItem).not.toHaveBeenCalled()
  })
  it('silently shows login when the initial CSRF request reports no session', async () => {
    apiClient.defaults.adapter = async (config) => {
      throw new AxiosError(
        'Unauthorized',
        'ERR_BAD_REQUEST',
        config,
        undefined,
        result(config, 401, {}),
      )
    }
    await restore()
    expect(session.state).toBe('login')
    expect(session.notice).toBe('')
  })
  it('reports an unavailable service before refresh without claiming an uncertain rotation', async () => {
    apiClient.defaults.adapter = async (config) => {
      throw new AxiosError(
        'Bad Gateway',
        'ERR_BAD_RESPONSE',
        config,
        undefined,
        result(config, 502, {}),
      )
    }
    await restore()
    expect(session.notice).toBe('無法連線至登入服務，請確認服務狀態後再試。')
  })
  it('does not hide a 401 after refresh has been sent', async () => {
    apiClient.defaults.adapter = async (config) => {
      if (config.url === '/auth/csrf')
        return result(config, 200, { csrf_token: 'latest' })
      throw new AxiosError(
        'Unauthorized',
        'ERR_BAD_REQUEST',
        config,
        undefined,
        result(config, 401, {}),
      )
    }
    await restore()
    expect(session.state).toBe('expired')
    expect(session.notice).toContain('續期結果不明')
  })
  it('does not replay an uncertain refresh', async () => {
    let count = 0
    apiClient.defaults.adapter = async (config) => {
      if (config.url?.endsWith('/csrf'))
        return result(config, 200, { csrf_token: 'latest' })
      count++
      throw new AxiosError('Network Error', 'ERR_NETWORK', config)
    }
    await expect(refresh()).rejects.toThrow()
    expect(count).toBe(1)
    expect(session.state).toBe('expired')
  })
  it('fails closed without cross-tab locks', async () => {
    Object.defineProperty(navigator, 'locks', {
      configurable: true,
      value: undefined,
    })
    const send = vi.fn()
    apiClient.defaults.adapter = send
    await expect(refresh()).rejects.toThrow()
    expect(send).not.toHaveBeenCalled()
    expect(session.state).toBe('expired')
  })
  it('clears the session and does not replay refresh when the response is malformed', async () => {
    const send = vi.fn(async (config: InternalAxiosRequestConfig) =>
      result(
        config,
        200,
        config.url?.endsWith('/csrf')
          ? { csrf_token: 'latest' }
          : { expires_in: 900 },
      ),
    )
    apiClient.defaults.adapter = send
    await expect(refresh()).rejects.toThrow()
    expect(send).toHaveBeenCalledTimes(2)
    expect(session.state).toBe('expired')
    expect(session.access).toBe('')
  })
  it('refreshes once after an admin 401 and retries with the new access token', async () => {
    const urls: string[] = []
    session.access = 'old'
    session.expiresAt = Date.now() + 900_000
    session.state = 'ready'
    apiClient.defaults.adapter = async (config) => {
      urls.push(config.url!)
      if (config.url === '/auth/csrf')
        return result(config, 200, { csrf_token: 'latest' })
      if (config.url === '/auth/refresh') return result(config, 200, tokens)
      if (config.headers.get('Authorization') === 'Bearer old') {
        throw new AxiosError(
          'Unauthorized',
          'ERR_BAD_REQUEST',
          config,
          undefined,
          result(config, 401, {}),
        )
      }
      expect(config.headers.get('Authorization')).toBe(
        `Bearer ${tokens.access_token}`,
      )
      return result(config, 200, { ok: true })
    }
    await expect(admin.get('/admin/articles')).resolves.toEqual({ ok: true })
    expect(urls).toEqual([
      '/admin/articles',
      '/auth/csrf',
      '/auth/refresh',
      '/admin/articles',
    ])
  })
  it('uses bearer authorization and reports member denial', async () => {
    apiClient.defaults.adapter = async (config) => {
      if (config.url === '/auth/login') return result(config, 200, tokens)
      expect(config.headers.get('Authorization')).toBe(
        `Bearer ${tokens.access_token}`,
      )
      throw new AxiosError(
        'Forbidden',
        'ERR_BAD_REQUEST',
        config,
        undefined,
        result(config, 403, { error: { message: 'Access denied.' } }),
      )
    }
    await login('admin@example.test', 'test-password')
    await expect(admin.get('/admin/articles')).rejects.toMatchObject({
      status: 403,
    })
    expect(session.access).toBe('')
    expect(session.state).toBe('login')
  })
})
