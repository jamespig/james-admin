const encoder = new TextEncoder()
const b64 = (value) =>
  btoa(String.fromCharCode(...value))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
const json64 = (value) => b64(encoder.encode(JSON.stringify(value)))

async function identity(secret, target, expectedEmail) {
  const key = JSON.parse(secret)
  if (
    key.type !== 'service_account' ||
    key.client_email !== expectedEmail ||
    typeof key.private_key !== 'string'
  )
    throw new Error('invalid identity')
  const pem = key.private_key.replace(
    /-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g,
    '',
  )
  const bytes = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0))
  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8',
    bytes,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const now = Math.floor(Date.now() / 1000)
  const header = json64({ alg: 'RS256', typ: 'JWT', kid: key.private_key_id })
  const claims = json64({
    iss: key.client_email,
    sub: key.client_email,
    aud: 'https://oauth2.googleapis.com/token',
    target_audience: target,
    iat: now,
    exp: now + 300,
  })
  const message = `${header}.${claims}`
  const signature = new Uint8Array(
    await crypto.subtle.sign(
      'RSASSA-PKCS1-v1_5',
      cryptoKey,
      encoder.encode(message),
    ),
  )
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${message}.${b64(signature)}`,
    }),
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error('identity unavailable')
  const token = await response.json()
  if (typeof token.id_token !== 'string')
    throw new Error('identity unavailable')
  return token.id_token
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const originConfig = env.ADMIN_ORIGIN
    const target = env.CLOUD_RUN_URL
    const path = url.pathname
    if (url.origin !== originConfig)
      return new Response('Not found', { status: 404 })
    const articlePath =
      /^\/api\/admin\/articles\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    const articleAction =
      /^\/api\/admin\/articles\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/(draft|publish|unpublish)$/i
    const allowed =
      (request.method === 'GET' &&
        (['/api/auth/csrf', '/api/admin/articles'].includes(path) ||
          articlePath.test(path))) ||
      (request.method === 'POST' &&
        ([
          '/api/auth/login',
          '/api/auth/refresh',
          '/api/auth/logout',
          '/api/auth/logout-all',
          '/api/admin/articles',
        ].includes(path) ||
          (/\/(publish|unpublish)$/i.test(path) &&
            articleAction.test(path)))) ||
      (request.method === 'PUT' &&
        /\/draft$/i.test(path) &&
        articleAction.test(path))
    if (!allowed) return new Response('Not found', { status: 404 })
    if (path === '/api/admin/articles') {
      for (const [name, value] of url.searchParams)
        if (
          !['limit', 'offset'].includes(name) ||
          !/^\d{1,7}$/.test(value) ||
          url.searchParams.getAll(name).length !== 1
        )
          return new Response('Bad request', { status: 400 })
    } else if (url.search) return new Response('Bad request', { status: 400 })
    const origin = request.headers.get('Origin')
    if (
      (request.method !== 'GET' && origin !== originConfig) ||
      (origin && origin !== originConfig)
    )
      return new Response('Forbidden', { status: 403 })
    try {
      const ip = request.headers.get('CF-Connecting-IP')
      if (
        !ip ||
        !(await env.API_LIMITER.limit({ key: ip })).success ||
        !(await env.TOTAL_LIMITER.limit({ key: 'all' })).success ||
        (path === '/api/auth/login' &&
          !(await env.LOGIN_LIMITER.limit({ key: ip })).success)
      )
        return new Response('Too many requests', {
          status: 429,
          headers: { 'Cache-Control': 'no-store', 'Retry-After': '60' },
        })
      let body
      if (request.method !== 'GET' && request.body) {
        const maxBytes = path.startsWith('/api/admin/articles') ? 1100000 : 8192
        const reader = request.body.getReader()
        let size = 0
        const chunks = []
        while (true) {
          const part = await reader.read()
          if (part.done) break
          size += part.value.byteLength
          if (size > maxBytes) {
            await reader.cancel()
            return new Response('Payload too large', { status: 413 })
          }
          chunks.push(part.value)
        }
        body = new Blob(chunks)
      }
      const headers = new Headers(request.headers)
      for (const name of [
        'host',
        'x-serverless-authorization',
        'proxy-authorization',
        'x-forwarded-host',
        'x-forwarded-proto',
        'connection',
        'transfer-encoding',
      ])
        headers.delete(name)
      headers.set(
        'X-Serverless-Authorization',
        `Bearer ${await identity(env.GCP_SERVICE_ACCOUNT, target, env.SERVICE_ACCOUNT_EMAIL)}`,
      )
      const targetUrl = new URL(path.slice(4) + url.search, target)
      return await fetch(targetUrl, {
        method: request.method,
        headers,
        body,
        redirect: 'manual',
        signal: AbortSignal.timeout(15000),
      })
    } catch {
      return new Response('Service unavailable', {
        status: 503,
        headers: { 'Cache-Control': 'no-store' },
      })
    }
  },
}
