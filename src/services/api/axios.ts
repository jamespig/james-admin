import axios, { type AxiosRequestConfig } from 'axios'

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields: Record<string, string> = {},
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// All requests remain on the same origin. Do not persist tokens or log request details.
export const apiClient = axios.create({
  baseURL: '/api',
  allowAbsoluteUrls: false,
  adapter: 'fetch',
  fetchOptions: { credentials: 'same-origin', cache: 'no-store' },
  headers: { Accept: 'application/json' },
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (!axios.isAxiosError(error)) return Promise.reject(error)
    const status = error.response?.status ?? 0
    const payload: unknown = error.response?.data
    const bodyError =
      typeof payload === 'object' && payload !== null && 'error' in payload
        ? payload.error
        : undefined
    const detail =
      typeof bodyError === 'object' && bodyError !== null
        ? bodyError
        : undefined
    const fields: Record<string, string> = {}
    if (
      detail &&
      'fields' in detail &&
      typeof detail.fields === 'object' &&
      detail.fields !== null
    ) {
      for (const [key, value] of Object.entries(detail.fields))
        fields[key] = String(value)
    }
    const message = detail && 'message' in detail ? detail.message : bodyError
    const fallback: Record<number, string> = {
      400: '請求內容有誤。',
      401: '請先登入。',
      403: '沒有權限執行此操作。',
      404: '找不到要求的資源。',
      409: '資料已變更，請重新確認。',
      422: '輸入資料有誤。',
      429: '請求過於頻繁，請稍後再試。',
    }
    return Promise.reject(
      new ApiError(
        status,
        typeof message === 'string'
          ? message
          : (fallback[status] ??
              (status >= 500
                ? '服務暫時無法使用。'
                : status
                  ? `HTTP ${status}`
                  : '網路連線失敗。')),
        fields,
      ),
    )
  },
)

type RequestOptions = {
  params?: AxiosRequestConfig['params']
  signal?: AbortSignal
  csrfToken?: string
  accessToken?: string
}

async function request(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  url: string,
  data?: unknown,
  options: RequestOptions = {},
): Promise<unknown> {
  const headers: Record<string, string> = {}
  if (options.csrfToken) headers['X-CSRF-Token'] = options.csrfToken
  if (options.accessToken)
    headers.Authorization = `Bearer ${options.accessToken}`
  const result = await apiClient.request<unknown>({
    method,
    url,
    data,
    params: options.params,
    signal: options.signal,
    headers,
  })
  return result.status === 204 ? null : result.data
}

export const http = {
  get: (url: string, options?: RequestOptions) =>
    request('GET', url, undefined, options),
  post: (url: string, data?: unknown, options?: RequestOptions) =>
    request('POST', url, data, options),
  put: (url: string, data?: unknown, options?: RequestOptions) =>
    request('PUT', url, data, options),
  delete: (url: string, options?: RequestOptions) =>
    request('DELETE', url, undefined, options),
}
