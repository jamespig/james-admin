// @vitest-environment node
import { test } from 'vitest'
import assert from 'node:assert/strict'
import { generateKeyPairSync } from 'node:crypto'
import worker from './worker.mjs'
const origin = 'https://admin.example.test'
const { privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
})
const pass = { limit: async () => ({ success: true }) }
const env = {
  ADMIN_ORIGIN: origin,
  CLOUD_RUN_URL: 'https://api.example.test',
  SERVICE_ACCOUNT_EMAIL: 'invoker@example.test',
  LOGIN_LIMITER: pass,
  API_LIMITER: pass,
  TOTAL_LIMITER: pass,
  GCP_SERVICE_ACCOUNT: JSON.stringify({
    type: 'service_account',
    client_email: 'invoker@example.test',
    private_key: privateKey,
  }),
}
const req = (path, init = {}) =>
  new Request(origin + path, {
    ...init,
    headers: { 'CF-Connecting-IP': '192.0.2.1', ...init.headers },
  })
test('route and origin policy fails closed', async () => {
  assert.equal(
    (await worker.fetch(req('/api/auth/register', { method: 'POST' }), env))
      .status,
    404,
  )
  assert.equal(
    (
      await worker.fetch(
        req('/api/auth/login', {
          method: 'POST',
          headers: { Origin: 'https://bad.invalid' },
        }),
        env,
      )
    ).status,
    403,
  )
  assert.equal(
    (await worker.fetch(req('/api/auth/csrf?secret=anything'), env)).status,
    400,
  )
  assert.equal(
    (
      await worker.fetch(req('/api/admin/articles?offset=1000000'), {
        ...env,
        GCP_SERVICE_ACCOUNT: 'bad',
      })
    ).status,
    503,
  )
})
test('rate limit and request size are enforced before credential use', async () => {
  assert.equal(
    (
      await worker.fetch(
        req('/api/auth/login', {
          method: 'POST',
          headers: { Origin: origin },
          body: 'x',
        }),
        { ...env, LOGIN_LIMITER: { limit: async () => ({ success: false }) } },
      )
    ).status,
    429,
  )
  assert.equal(
    (
      await worker.fetch(
        req('/api/auth/login', {
          method: 'POST',
          headers: { Origin: origin },
          body: 'x'.repeat(8193),
        }),
        env,
      )
    ).status,
    413,
  )
})
test('service identity is distinct from application Authorization', async () => {
  const original = globalThis.fetch
  let calls = 0
  globalThis.fetch = async (url, options) => {
    calls++
    if (String(url) === 'https://oauth2.googleapis.com/token') {
      const claims = JSON.parse(
        Buffer.from(
          options.body.get('assertion').split('.')[1],
          'base64url',
        ).toString(),
      )
      assert.equal(claims.target_audience, 'https://api.example.test')
      return Response.json({ id_token: 'mock-google-id' })
    }
    assert.equal(options.headers.get('Authorization'), 'Bearer app-token')
    assert.equal(
      options.headers.get('X-Serverless-Authorization'),
      'Bearer mock-google-id',
    )
    return new Response(null, { status: 204 })
  }
  try {
    const result = await worker.fetch(
      req('/api/admin/articles?limit=1&offset=0', {
        headers: {
          Authorization: 'Bearer app-token',
          'X-Serverless-Authorization': 'attacker',
        },
      }),
      env,
    )
    assert.equal(result.status, 204)
    assert.equal(calls, 2)
  } finally {
    globalThis.fetch = original
  }
})
test('article routes enforce methods, UUID and body limits', async () => {
  const id = '00000000-0000-4000-8000-000000000001'
  assert.equal(
    (
      await worker.fetch(
        req('/api/admin/articles/not-a-uuid/draft', {
          method: 'PUT',
          headers: { Origin: origin },
          body: '{}',
        }),
        env,
      )
    ).status,
    404,
  )
  assert.equal(
    (
      await worker.fetch(
        req(`/api/admin/articles/${id}/publish`, {
          method: 'PUT',
          headers: { Origin: origin },
          body: '{}',
        }),
        env,
      )
    ).status,
    404,
  )
  assert.equal(
    (
      await worker.fetch(
        req(`/api/admin/articles/${id}/draft`, {
          method: 'PUT',
          headers: { Origin: origin },
          body: 'x'.repeat(1100001),
        }),
        env,
      )
    ).status,
    413,
  )
  const original = globalThis.fetch
  globalThis.fetch = async (url, options) =>
    String(url) === 'https://oauth2.googleapis.com/token'
      ? Response.json({ id_token: 'mock-google-id' })
      : new Response(null, { status: 204 })
  try {
    for (const [method, path] of [
      ['POST', '/api/admin/articles'],
      ['PUT', `/api/admin/articles/${id}/draft`],
      ['POST', `/api/admin/articles/${id}/publish`],
      ['POST', `/api/admin/articles/${id}/unpublish`],
    ]) {
      assert.equal(
        (
          await worker.fetch(
            req(path, { method, headers: { Origin: origin }, body: '{}' }),
            env,
          )
        ).status,
        204,
      )
    }
  } finally {
    globalThis.fetch = original
  }
})
