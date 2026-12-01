import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
await server.listen()
const port = server.httpServer.address().port
const browser = await chromium.launch({ headless: true })
const article = {
  id: '00000000-0000-4000-8000-000000000099',
  revision: 1,
  slug: null,
  is_published: false,
  first_published_at: null,
  last_published_at: null,
  draft: null,
  published: null,
}
let exists = false
let loggedIn = false
let conflictNext = false
try {
  for (const viewport of [
    { width: 1280, height: 900 },
    { width: 390, height: 844 },
  ]) {
    exists = false
    loggedIn = false
    article.revision = 1
    article.slug = null
    article.is_published = false
    article.first_published_at = null
    article.draft = null
    article.published = null
    const context = await browser.newContext({ viewport })
    const page = await context.newPage()
    await page.route('**/api/**', async (route) => {
      const req = route.request()
      const url = new URL(req.url())
      const path = url.pathname.slice(4)
      let status = 200
      let body = {}
      if (path === '/auth/csrf') {
        status = loggedIn ? 200 : 401
        body = { csrf_token: 'csrf' }
      } else if (path === '/auth/login') {
        loggedIn = true
        body = {
          access_token: 'mock-access',
          csrf_token: 'csrf',
          expires_in: 900,
          session_expires_at: '2030-01-01T00:00:00Z',
        }
      } else if (path === '/auth/refresh') {
        body = {
          access_token: 'mock-access',
          csrf_token: 'csrf',
          expires_in: 900,
          session_expires_at: '2030-01-01T00:00:00Z',
        }
      } else if (path === '/auth/logout') {
        loggedIn = false
        status = 204
      } else if (path === '/admin/articles' && req.method() === 'GET')
        body = { articles: exists ? [article] : [], limit: 20, offset: 0 }
      else if (path === '/admin/articles' && req.method() === 'POST') {
        exists = true
        article.draft = req.postDataJSON()
        body = { id: article.id, revision: article.revision }
        status = 201
      } else if (path.endsWith('/draft')) {
        if (conflictNext) {
          conflictNext = false
          status = 409
          body = { error: { message: 'Conflict' } }
        } else {
          article.draft = req.postDataJSON().draft
          article.revision++
          body = { id: article.id, revision: article.revision }
        }
      } else if (path.endsWith('/publish')) {
        article.published = article.draft || article.published
        article.draft = null
        article.is_published = true
        article.slug = article.published.slug
        article.first_published_at ||= new Date().toISOString()
        article.revision++
        body = { id: article.id, revision: article.revision }
      } else if (path.endsWith('/unpublish')) {
        article.is_published = false
        article.revision++
        body = { id: article.id, revision: article.revision }
      } else if (path === `/admin/articles/${article.id}`) body = article
      else {
        status = 404
        body = { error: { message: 'Not found' } }
      }
      await route.fulfill({
        status,
        contentType: 'application/json',
        body: status === 204 ? '' : JSON.stringify(body),
      })
    })
    await page.goto(`http://127.0.0.1:${port}`)
    await page.getByLabel('Email').fill('admin@example.test')
    await page.getByLabel('密碼').fill('test-password')
    await page.getByRole('button', { name: '登入', exact: true }).click()
    await page.getByRole('heading', { name: '所有文章' }).waitFor()
    await page.getByText('目前沒有文章').waitFor()
    await page.getByRole('button', { name: '新增草稿' }).click()
    await page.getByLabel('標題').fill('Browser article')
    await page.getByLabel('摘要').fill('Summary')
    await page.getByLabel('Slug').fill('browser-article')
    await page.getByLabel('分類').fill('Tech')
    await page
      .getByLabel('Markdown 內文')
      .fill('**Safe** <script>alert(1)</script>')
    await page
      .getByRole('complementary', { name: 'Markdown 即時預覽' })
      .getByText('Safe')
      .waitFor()
    assert.equal(await page.locator('.markdown script').count(), 0)
    await page.getByRole('button', { name: '儲存草稿' }).click()
    await page.getByText('草稿已儲存。').waitFor()
    await page.getByRole('button', { name: '發布／重新發布' }).click()
    await page.getByText('文章已發布。').waitFor()
    assert.equal(article.is_published, true)
    await page.getByRole('button', { name: '取消發布' }).click()
    await page.getByText('文章已取消發布。').waitFor()
    await page.getByRole('button', { name: '發布／重新發布' }).click()
    await page.getByText('文章已發布。').waitFor()
    assert.equal(article.published.title, 'Browser article')
    await page.getByLabel('標題').fill('Unsent changes')
    page.once('dialog', (dialog) => dialog.dismiss())
    await page.getByRole('button', { name: '返回列表' }).click()
    assert.equal(await page.getByLabel('標題').inputValue(), 'Unsent changes')
    conflictNext = true
    await page.getByRole('button', { name: '儲存草稿' }).click()
    await page.getByText('版本衝突。').waitFor()
    assert.equal(await page.getByLabel('標題').inputValue(), 'Unsent changes')
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    )
    await page.getByLabel('標題').fill('Browser article')
    await page.getByRole('button', { name: '登出' }).click()
    await page.getByRole('heading', { name: '登入管理後台' }).waitFor()
    assert.equal(
      await page.evaluate(() => localStorage.length + sessionStorage.length),
      0,
    )
    await context.close()
  }
  console.log('BROWSER: PASS desktop and narrow viewport with mocked API')
} finally {
  await browser.close()
  await server.close()
}
