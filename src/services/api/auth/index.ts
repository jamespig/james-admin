import { reactive } from 'vue'
import { ApiError, http } from '../axios'
import { csrfSchema, tokensSchema, type Tokens } from './schemas'

export const session = reactive({
  access: '',
  csrf: '',
  expiresAt: 0,
  state: 'checking' as 'checking' | 'ready' | 'login' | 'expired',
  notice: '',
})

function clear(state: 'login' | 'expired', notice = '') {
  session.access = ''
  session.csrf = ''
  session.expiresAt = 0
  session.state = state
  session.notice = notice
}
function accept(data: Tokens) {
  session.access = data.access_token
  session.csrf = data.csrf_token
  session.expiresAt = Date.now() + data.expires_in * 1000
  session.state = 'ready'
  session.notice = ''
}
export async function login(email: string, password: string) {
  accept(
    tokensSchema.parse(await http.post('/auth/login', { email, password })),
  )
}
class LockUnavailableError extends ApiError {}

async function locked<T>(fn: () => Promise<T>): Promise<T> {
  if (!navigator.locks?.request)
    throw new LockUnavailableError(
      0,
      '此瀏覽器無法安全協調多分頁續期，請重新登入。',
    )
  return navigator.locks.request(
    'james-admin-refresh',
    { mode: 'exclusive' },
    fn,
  )
}
async function refreshSession(silentMissingSession: boolean) {
  let refreshSent = false
  try {
    await locked(async () => {
      const csrf = csrfSchema.parse(await http.get('/auth/csrf'))
      refreshSent = true
      const data = await http.post('/auth/refresh', undefined, {
        csrfToken: csrf.csrf_token,
      })
      accept(tokensSchema.parse(data))
    })
  } catch (error) {
    if (
      silentMissingSession &&
      !refreshSent &&
      error instanceof ApiError &&
      error.status === 401
    ) {
      clear('login')
    } else if (!refreshSent && error instanceof LockUnavailableError) {
      clear('expired', error.message)
    } else if (
      !refreshSent &&
      error instanceof ApiError &&
      (error.status === 0 || error.status >= 500)
    ) {
      clear('expired', '無法連線至登入服務，請確認服務狀態後再試。')
    } else {
      clear('expired', '工作階段已失效或續期結果不明，請重新登入。')
    }
    throw error
  }
}
export async function refresh() {
  await refreshSession(false)
}
export async function restore() {
  try {
    await refreshSession(true)
  } catch {
    // The state and any notice were set by refreshSession.
  }
}
export async function logout() {
  try {
    const revoke = async () => {
      const csrf = csrfSchema.parse(await http.get('/auth/csrf'))
      await http.post('/auth/logout', undefined, { csrfToken: csrf.csrf_token })
    }
    if (typeof navigator.locks?.request === 'function') await locked(revoke)
    else await revoke()
    clear('login')
  } catch (error) {
    clear('expired', '登出結果不明。請關閉此分頁；再次登入前請確認工作階段。')
    throw error
  }
}
async function authorizedRequest(
  send: (accessToken: string) => Promise<unknown>,
): Promise<unknown> {
  if (!session.access || Date.now() >= session.expiresAt - 30000) {
    if (!session.access && session.state !== 'ready')
      throw new ApiError(401, '請先登入。')
    await refresh()
  }
  try {
    try {
      return await send(session.access)
    } catch (error) {
      if (!(error instanceof ApiError) || error.status !== 401) throw error
      await refresh()
      return await send(session.access)
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 401)
      clear('expired', '工作階段已失效，請重新登入。')
    if (error instanceof ApiError && error.status === 403)
      clear('login', '此帳號沒有後台權限。')
    throw error
  }
}

export const admin = {
  get: (url: string, params?: Record<string, unknown>) =>
    authorizedRequest((accessToken) => http.get(url, { params, accessToken })),
  post: (url: string, data?: unknown) =>
    authorizedRequest((accessToken) => http.post(url, data, { accessToken })),
  put: (url: string, data?: unknown) =>
    authorizedRequest((accessToken) => http.put(url, data, { accessToken })),
  delete: (url: string) =>
    authorizedRequest((accessToken) => http.delete(url, { accessToken })),
}
