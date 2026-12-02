import { afterEach, describe, expect, it } from 'vitest'
import { AxiosError, AxiosHeaders, type AxiosAdapter } from 'axios'
import { apiClient, http } from './axios'

const originalAdapter = apiClient.defaults.adapter

afterEach(() => {
  apiClient.defaults.adapter = originalAdapter
})

describe('HTTP transport', () => {
  it('exposes methods, attaches security headers, and returns response data', async () => {
    const calls: string[] = []
    apiClient.defaults.adapter = (async (config) => {
      calls.push(config.method ?? '')
      if (config.url === '/protected')
        expect(config.headers.get('Authorization')).toBe('Bearer test-value')
      if (config.url === '/refresh')
        expect(config.headers.get('X-CSRF-Token')).toBe('csrf-value')
      return {
        config,
        status: config.method === 'delete' ? 204 : 200,
        statusText: '',
        headers: new AxiosHeaders(),
        data: { ok: true },
      }
    }) satisfies AxiosAdapter
    await expect(
      http.get('/protected', { accessToken: 'test-value' }),
    ).resolves.toEqual({ ok: true })
    await expect(
      http.post('/refresh', undefined, { csrfToken: 'csrf-value' }),
    ).resolves.toEqual({ ok: true })
    await http.put('/resource', { value: 1 })
    await expect(http.delete('/resource')).resolves.toBeNull()
    expect(calls).toEqual(['get', 'post', 'put', 'delete'])
  })

  it('normalizes HTTP errors and retains status and validation details', async () => {
    apiClient.defaults.adapter = async (config) => {
      throw new AxiosError('Error', 'ERR_BAD_REQUEST', config, undefined, {
        config,
        status: 409,
        statusText: '',
        headers: new AxiosHeaders(),
        data: { error: { fields: { revision: 'stale' } } },
      })
    }
    await expect(http.put('/resource')).rejects.toMatchObject({
      status: 409,
      message: '資料已變更，請重新確認。',
      fields: { revision: 'stale' },
    })
  })
})
