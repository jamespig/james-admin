// @vitest-environment node
import { test } from 'vitest'
import assert from 'node:assert/strict'
import worker from './app-worker.mjs'

test('serves SPA assets without sending them to the API', async () => {
  const response = await worker.fetch(
    new Request('https://admin.example/login'),
    {
      ASSETS: { fetch: async () => new Response('application') },
    },
  )
  assert.equal(await response.text(), 'application')
})

test('API paths do not fall through to the SPA', async () => {
  const response = await worker.fetch(
    new Request('https://admin.example/api/auth/register', { method: 'POST' }),
    {
      ADMIN_ORIGIN: 'https://admin.example',
      ASSETS: {
        fetch: async () => {
          throw new Error('unexpected asset')
        },
      },
    },
  )
  assert.equal(response.status, 404)
})
