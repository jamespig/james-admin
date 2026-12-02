import { admin, login, logout, restore, session } from '../../services/api/auth'
import { ApiError } from '../../services/api/axios'

let authorized = false
let initialization: Promise<void> | undefined

function discardSession(message: string) {
  authorized = false
  session.access = ''
  session.csrf = ''
  session.expiresAt = 0
  session.state = 'login'
  session.notice = message
}

async function verifyAdmin() {
  await admin.get('/admin/articles', { limit: 1, offset: 0 })
  authorized = true
}

export function initializeSession() {
  initialization ??= (async () => {
    await restore()
    if (session.state !== 'ready') return
    try {
      await verifyAdmin()
    } catch (error) {
      discardSession(
        error instanceof ApiError && error.status === 403
          ? '此帳號沒有後台權限。'
          : '無法確認後台權限，請重新登入。',
      )
    }
  })()
  return initialization
}

export function isAuthorized() {
  return authorized && session.state === 'ready' && Boolean(session.access)
}

export async function signIn(email: string, password: string) {
  authorized = false
  await login(email, password)
  try {
    await verifyAdmin()
  } catch (error) {
    discardSession(
      error instanceof ApiError && error.status === 403
        ? '此帳號沒有後台權限。'
        : '無法確認後台權限，請稍後重新登入。',
    )
    throw error
  }
}

export async function signOut() {
  authorized = false
  await logout()
}
