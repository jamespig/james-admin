import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  session: {
    access: '',
    csrf: '',
    expiresAt: 0,
    state: 'checking',
    notice: '',
  },
  login: vi.fn(),
  restore: vi.fn(),
  admin: { get: vi.fn() },
  logout: vi.fn(),
}))
vi.mock('../../services/api/auth', () => mocks)

beforeEach(() => {
  vi.resetModules()
  vi.clearAllMocks()
  Object.assign(mocks.session, {
    access: '',
    csrf: '',
    expiresAt: 0,
    state: 'checking',
    notice: '',
  })
  mocks.login.mockImplementation(async () => {
    Object.assign(mocks.session, {
      access: 'memory-only',
      csrf: 'memory-only',
      state: 'ready',
    })
  })
  mocks.restore.mockImplementation(async () => {
    mocks.session.state = 'login'
  })
  mocks.admin.get.mockResolvedValue({ articles: [] })
})

describe('admin session orchestration', () => {
  it('authorizes only after the backend confirms admin access', async () => {
    const { initializeSession, isAuthorized, signIn } =
      await import('./session')
    await Promise.all([initializeSession(), initializeSession()])
    expect(mocks.restore).toHaveBeenCalledTimes(1)
    expect(isAuthorized()).toBe(false)
    await signIn('admin@example.test', 'example')
    expect(mocks.admin.get).toHaveBeenCalledWith('/admin/articles', {
      limit: 1,
      offset: 0,
    })
    expect(isAuthorized()).toBe(true)
  })

  it('rejects a member and removes the in-memory session', async () => {
    const { isAuthorized, signIn } = await import('./session')
    const { ApiError } = await import('../../services/api/axios')
    mocks.admin.get.mockRejectedValue(new ApiError(403, 'Forbidden'))
    await expect(
      signIn('member@example.test', 'example'),
    ).rejects.toMatchObject({ status: 403 })
    expect(isAuthorized()).toBe(false)
    expect(mocks.session).toMatchObject({
      access: '',
      csrf: '',
      state: 'login',
      notice: '此帳號沒有後台權限。',
    })
  })

  it('fails closed when restored access cannot be verified', async () => {
    const { initializeSession, isAuthorized } = await import('./session')
    mocks.restore.mockImplementation(async () => {
      Object.assign(mocks.session, { access: 'memory-only', state: 'ready' })
    })
    const { ApiError } = await import('../../services/api/axios')
    mocks.admin.get.mockRejectedValue(new ApiError(503, 'Unavailable'))
    await initializeSession()
    expect(isAuthorized()).toBe(false)
    expect(mocks.session.access).toBe('')
  })

  it('removes authorization before a logout attempt', async () => {
    const { isAuthorized, signIn, signOut } = await import('./session')
    await signIn('admin@example.test', 'example')
    mocks.logout.mockRejectedValue(new Error('unavailable'))
    await expect(signOut()).rejects.toThrow()
    expect(isAuthorized()).toBe(false)
  })
})
