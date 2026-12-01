import { beforeEach, expect, it } from 'vitest'
import { AxiosError, AxiosHeaders } from 'axios'
import { apiClient } from '../axios'
import { listArticles, saveDraft } from './index'
import { session } from '../auth'

beforeEach(() => {
  session.access = 'test-only'
  session.expiresAt = Date.now() + 900_000
  session.state = 'ready'
})

it('rejects malformed successful article responses', async () => {
  apiClient.defaults.adapter = async (config) => ({
    config,
    status: 200,
    statusText: '',
    headers: new AxiosHeaders(),
    data: { articles: 'invalid', offset: 0, limit: 20 },
  })
  await expect(listArticles(0)).rejects.toThrow()
})

it('retains HTTP status and field errors for conflicts', async () => {
  apiClient.defaults.adapter = async (config) => {
    const response = {
      config,
      status: 409,
      statusText: '',
      headers: new AxiosHeaders(),
      data: { error: { message: 'Conflict', fields: { revision: 'stale' } } },
    }
    throw new AxiosError(
      'Conflict',
      'ERR_BAD_REQUEST',
      config,
      undefined,
      response,
    )
  }
  await expect(saveDraft('article', 2, {})).rejects.toMatchObject({
    status: 409,
    fields: { revision: 'stale' },
  })
})
