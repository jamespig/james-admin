import { reactive } from 'vue'
import { ApiError, request } from '../axios'
import { csrfSchema, tokensSchema, type Tokens } from './schemas'
import type { AxiosRequestConfig } from 'axios'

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
    tokensSchema.parse(
      await request({
        url: '/auth/login',
        method: 'POST',
        data: { email, password },
      }),
    ),
  )
}
async function locked<T>(fn: () => Promise<T>): Promise<T> {
  if (!navigator.locks?.request)
    throw new ApiError(0, '此瀏覽器無法安全協調多分頁續期，請重新登入。')
  return navigator.locks.request(
    'james-admin-refresh',
    { mode: 'exclusive' },
    fn,
  )
}
export async function refresh() {
  try {
    await locked(async () => {
      const csrf = csrfSchema.parse(await request({ url: '/auth/csrf' }))
      const data = await request({
        url: '/auth/refresh',
        method: 'POST',
        headers: { 'X-CSRF-Token': csrf.csrf_token },
      })
      accept(tokensSchema.parse(data))
    })
  } catch (error) {
    clear(
      'expired',
      error instanceof ApiError && error.status === 0
        ? error.message
        : '工作階段已失效或續期結果不明，請重新登入。',
    )
    throw error
  }
}
export async function restore() {
  try {
    await refresh()
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) clear('login')
  }
}
export async function logout() {
  try {
    const revoke = async () => {
      const csrf = csrfSchema.parse(await request({ url: '/auth/csrf' }))
      await request({
        url: '/auth/logout',
        method: 'POST',
        headers: { 'X-CSRF-Token': csrf.csrf_token },
      })
    }
    if (typeof navigator.locks?.request === 'function') await locked(revoke)
    else await revoke()
    clear('login')
  } catch (error) {
    clear('expired', '登出結果不明。請關閉此分頁；再次登入前請確認工作階段。')
    throw error
  }
}
export async function admin(
  path: string,
  config: AxiosRequestConfig = {},
): Promise<unknown> {
  if (!session.access || Date.now() >= session.expiresAt - 30000) {
    if (!session.access && session.state !== 'ready')
      throw new ApiError(401, '請先登入。')
    await refresh()
  }
  const send = () =>
    request({
      ...config,
      url: path,
      headers: { ...config.headers, Authorization: `Bearer ${session.access}` },
    })
  try {
    try {
      return await send()
    } catch (error) {
      if (!(error instanceof ApiError) || error.status !== 401) throw error
      await refresh()
      return await send()
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 401)
      clear('expired', '工作階段已失效，請重新登入。')
    if (error instanceof ApiError && error.status === 403)
      clear('login', '此帳號沒有後台權限。')
    throw error
  }
}
