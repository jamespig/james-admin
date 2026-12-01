import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import net from 'node:net'
import os from 'node:os'
import pg from 'pg'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const here = path.dirname(fileURLToPath(import.meta.url))
const backend = process.env.BURROW_PATH
if (!backend) throw new Error('BURROW_PATH is required')
const dsn = process.env.TEST_DATABASE_URL
if (!dsn) throw new Error('TEST_DATABASE_URL is required')
const parsed = new URL(dsn)
if (
  !['127.0.0.1', 'localhost', '::1'].includes(parsed.hostname) ||
  !parsed.pathname.endsWith('_test')
)
  throw new Error('Only a loopback database ending in _test is allowed')
const schema = 'jam26_' + randomBytes(8).toString('hex')
const slug = schema.replace('_', '-')
const root = new pg.Client({ connectionString: dsn })
const binDir = mkdtempSync(path.join(os.tmpdir(), 'jam26-api-'))
const serverBin = path.join(binDir, 'server')
let scoped, api, vite, browser
const password = randomBytes(24).toString('base64url')
const email = `jam26-${schema}@example.test`
async function freePort() {
  const s = net.createServer()
  await new Promise((yes, no) =>
    s.once('error', no).listen(0, '127.0.0.1', yes),
  )
  const p = s.address().port
  await new Promise((yes) => s.close(yes))
  return p
}
async function healthy(port) {
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch(`http://127.0.0.1:${port}/health`)).ok) return
    } catch {}
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error('Local Go API did not become healthy')
}
function go(args, env = process.env) {
  const result = spawnSync('go', args, {
    cwd: backend,
    env,
    stdio: ['pipe', 'ignore', 'pipe'],
  })
  if (result.status !== 0)
    throw new Error(
      `Go command failed: ${args.join(' ')}; ${result.stderr?.toString().slice(0, 400) || result.error?.message || 'unknown error'}`,
    )
}
try {
  await root.connect()
  await root.query(`CREATE SCHEMA ${schema}`)
  const scopedUrl = new URL(dsn)
  scopedUrl.searchParams.set('search_path', schema)
  const scopedDsn = scopedUrl.toString()
  go(['run', './cmd/migrate', 'up'], {
    ...process.env,
    DATABASE_URL: scopedDsn,
  })
  scoped = new pg.Client({
    connectionString: dsn,
    options: `-c search_path=${schema}`,
  })
  await scoped.connect()
  assert.equal(
    (await scoped.query('SELECT current_schema() AS schema')).rows[0].schema,
    schema,
  )
  const hashed = spawnSync('go', ['run', path.join(here, 'hash.go')], {
    cwd: backend,
    input: password,
    encoding: 'utf8',
  })
  if (hashed.status !== 0) throw new Error('Test password hash failed')
  const userID = randomUUID()
  await scoped.query(
    'INSERT INTO users(id,email,display_name,email_verified_at,role) VALUES($1,$2,$3,now(),$4)',
    [userID, email, 'JAM26 Test Admin', 'admin'],
  )
  await scoped.query(
    'INSERT INTO password_credentials(user_id,password_hash) VALUES($1,$2)',
    [userID, hashed.stdout],
  )
  const apiPort = await freePort()
  go(['build', '-o', serverBin, './cmd/server'])
  vite = await createServer({
    server: {
      host: '127.0.0.1',
      port: 0,
      proxy: {
        '/api': {
          target: `http://127.0.0.1:${apiPort}`,
          rewrite: (p) => p.replace(/^\/api/, ''),
        },
      },
    },
  })
  await vite.listen()
  const sitePort = vite.httpServer.address().port
  const origin = `http://127.0.0.1:${sitePort}`
  api = spawn(serverBin, [], {
    cwd: backend,
    env: {
      ...process.env,
      DATABASE_URL: scopedDsn,
      PORT: String(apiPort),
      ADMIN_ORIGIN: origin,
      JWT_KEY_ID: 'jam26',
      JWT_KEY: randomBytes(32).toString('base64url'),
    },
    stdio: 'ignore',
  })
  await healthy(apiPort)
  browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  await page.goto(origin)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('密碼').fill(password)
  await page.getByRole('button', { name: '登入', exact: true }).click()
  await page.getByRole('heading', { name: '所有文章' }).waitFor()
  const refreshCookie = (await page.context().cookies()).find(
    (c) => c.name === '__Host-refresh',
  )
  assert.equal(refreshCookie?.httpOnly, true)
  assert.equal(refreshCookie?.secure, true)
  assert.equal(refreshCookie?.sameSite, 'Strict')
  await page.getByRole('button', { name: '新增草稿' }).click()
  await page.getByLabel('標題').fill('First title')
  await page.getByRole('button', { name: '儲存草稿' }).click()
  await page.getByText('草稿已儲存。').waitFor()
  await page.getByRole('button', { name: '發布／重新發布' }).click()
  await page.getByText('請檢查欄位內容。').waitFor()
  await page.getByLabel('摘要').fill('Summary')
  await page.getByLabel('Slug').fill(slug)
  await page.getByLabel('分類').fill('Tech')
  await page.getByLabel('標籤（以逗號分隔）').fill('old')
  await page.getByLabel('Markdown 內文').fill('**First content**')
  await page.getByRole('button', { name: '儲存草稿' }).click()
  await page.getByText('草稿已儲存。').waitFor()
  await page.getByRole('button', { name: '發布／重新發布' }).click()
  await page.getByText('文章已發布。').waitFor()
  const publicGet = async () =>
    page.evaluate(async (slug) => {
      const r = await fetch(`/api/articles/${slug}`)
      return { status: r.status, body: await r.json() }
    }, slug)
  let publicArticle = await publicGet()
  assert.equal(publicArticle.status, 200)
  assert.equal(publicArticle.body.title, 'First title')
  await page.getByLabel('標題').fill('Second title')
  await page.getByLabel('標籤（以逗號分隔）').fill('secret-draft')
  await page.getByRole('button', { name: '儲存草稿' }).click()
  await page.getByText('草稿已儲存。').waitFor()
  publicArticle = await publicGet()
  assert.equal(publicArticle.body.title, 'First title')
  assert.equal(publicArticle.body.tags.includes('secret-draft'), false)
  await page.getByRole('button', { name: '更新發布版本' }).click()
  await page.getByText('文章已發布。').waitFor()
  assert.equal((await publicGet()).body.title, 'Second title')
  await page.getByRole('button', { name: '取消發布' }).click()
  await page.getByText('文章已取消發布。').waitFor()
  assert.equal((await publicGet()).status, 404)
  await page.getByRole('button', { name: '發布／重新發布' }).click()
  await page.getByText('文章已發布。').waitFor()
  assert.equal((await publicGet()).body.title, 'Second title')
  await page.reload()
  await page.getByRole('heading', { name: '所有文章' }).waitFor()
  assert.equal(
    await page.evaluate(() => localStorage.length + sessionStorage.length),
    0,
  )
  await page.getByRole('button', { name: '登出' }).click()
  await page.getByRole('heading', { name: '登入管理後台' }).waitFor()
  assert.equal(
    await page.evaluate(async () => (await fetch('/api/auth/csrf')).status),
    401,
  )
  await page.close()
  console.log(
    'LIVE E2E: PASS isolated schema, real Go API, browser lifecycle and public draft isolation',
  )
} finally {
  if (browser) await browser.close()
  if (api) {
    api.kill('SIGTERM')
    await new Promise((r) => api.once('exit', r))
  }
  if (vite) await vite.close()
  if (scoped) await scoped.end()
  await root.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`).catch(() => {})
  await root.end()
  rmSync(binDir, { recursive: true, force: true })
}
