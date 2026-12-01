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
    return Promise.reject(
      new ApiError(
        status,
        typeof message === 'string'
          ? message
          : status
            ? `HTTP ${status}`
            : '網路連線失敗。',
        fields,
      ),
    )
  },
)

export async function request(config: AxiosRequestConfig): Promise<unknown> {
  const result = await apiClient.request<unknown>(config)
  return result.status === 204 ? null : result.data
}
