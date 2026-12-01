import { clearSession, getSession, saveSession } from '../auth/session'
import type { Tokens } from './types'

const BASE_URL = 'https://ticket.recruit.kayple.com'
const TIMEOUT_MS = 10_000
const MAX_RETRIES = 2
const MAX_RETRY_WAIT_SEC = 5

export class ApiError extends Error {
  status: number
  code: string
  fields: Record<string, string>
  retryAfter?: number
  remaining?: number
  remainingAttempts?: number
  saleOpensAt?: string

  constructor(status: number, code: string, message: string, extra: Partial<ApiError> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = extra.fields ?? {}
    this.retryAfter = extra.retryAfter
    this.remaining = extra.remaining
    this.remainingAttempts = extra.remainingAttempts
    this.saleOpensAt = extra.saleOpensAt
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST'
  body?: unknown
  headers?: Record<string, string>
  auth?: boolean
  signal?: AbortSignal
}

async function send<T>(path: string, options: RequestOptions, token?: string): Promise<T> {
  const { method = 'GET', body, signal } = options
  const headers: Record<string, string> = { ...options.headers }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const controller = new AbortController()
  const abort = () => controller.abort()
  if (signal?.aborted) abort()
  signal?.addEventListener('abort', abort)
  const timer = setTimeout(abort, TIMEOUT_MS)

  try {
    const response = await fetch(BASE_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    })
    if (response.status === 204) return undefined as T
    const data = await response.json().catch(() => null)
    if (response.ok && data !== null) return data as T

    throw new ApiError(
      response.status,
      data?.error ?? 'UNKNOWN',
      data?.message ?? '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.',
      {
        fields: data?.fields,
        retryAfter: data?.retryAfter ?? (Number(response.headers.get('Retry-After')) || undefined),
        remaining: data?.remaining,
        remainingAttempts: data?.remainingAttempts,
        saleOpensAt: data?.saleOpensAt,
      },
    )
  } catch (error) {
    if (error instanceof ApiError || signal?.aborted) throw error
    if (controller.signal.aborted) {
      throw new ApiError(0, 'TIMEOUT', '응답이 늦어지고 있습니다. 다시 시도해 주세요.')
    }
    throw new ApiError(0, 'NETWORK_ERROR', '네트워크 연결을 확인해 주세요.')
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abort)
  }
}

/** 다시 보내도 안전한 요청에만 사용한다. */
async function sendWithRetry<T>(path: string, options: RequestOptions, token?: string): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await send<T>(path, options, token)
    } catch (error) {
      const retryable = error instanceof ApiError && [0, 429, 503, 504].includes(error.status)
      if (!retryable || attempt >= MAX_RETRIES) throw error
      if ((error.retryAfter ?? 0) > MAX_RETRY_WAIT_SEC) throw error
      const wait = error.retryAfter ? error.retryAfter * 1000 : 500 * 2 ** attempt
      await new Promise((resolve) => setTimeout(resolve, wait))
      if (options.signal?.aborted) throw error
    }
  }
}

let refreshing: Promise<void> | null = null

/** 동시에 만료된 요청이 여러 개여도 갱신은 한 번만 한다. */
function refreshTokens(expiredToken: string) {
  refreshing ??= withLock(() => doRefresh(expiredToken)).finally(() => {
    refreshing = null
  })
  return refreshing
}

/** 지원하는 브라우저에서는 탭 사이에서도 갱신이 겹치지 않게 한다. */
function withLock(task: () => Promise<void>): Promise<void> {
  if (!globalThis.navigator?.locks) return task()
  return navigator.locks.request('ticket.refresh', task)
}

async function doRefresh(expiredToken: string) {
  const session = getSession()
  // 이미 로그아웃했거나 다른 탭이 갱신을 마친 경우
  if (!session || session.accessToken !== expiredToken) return

  const stillCurrent = () => getSession()?.refreshToken === session.refreshToken
  try {
    const tokens = await sendWithRetry<Tokens>('/v1/auth/refresh', {
      method: 'POST',
      body: { refreshToken: session.refreshToken },
    })
    // 갱신 중에 로그아웃했다면 되살리지 않는다.
    if (stillCurrent()) saveSession({ ...session, ...tokens })
  } catch (error) {
    // 401일 때만 로그아웃한다. 일시적 실패에는 로그인 상태를 유지한다.
    if (error instanceof ApiError && error.status === 401 && stillCurrent()) clearSession()
    throw error
  }
}

const loginRequired = () => new ApiError(401, 'UNAUTHORIZED', '로그인이 필요합니다.')

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  // POST는 중복 처리될 수 있어 자동으로 다시 보내지 않는다.
  const execute = (token?: string) =>
    (options.method ?? 'GET') === 'GET'
      ? sendWithRetry<T>(path, options, token)
      : send<T>(path, options, token)

  if (!options.auth) return execute()

  const token = getSession()?.accessToken
  if (!token) throw loginRequired()

  try {
    try {
      return await execute(token)
    } catch (error) {
      if (!(error instanceof ApiError && error.code === 'TOKEN_EXPIRED')) throw error
      await refreshTokens(token)
      const renewed = getSession()?.accessToken
      if (!renewed) throw loginRequired()
      return await execute(renewed)
    }
  } catch (error) {
    if (error instanceof ApiError && ['INVALID_TOKEN', 'UNAUTHORIZED'].includes(error.code)) {
      clearSession()
    }
    throw error
  }
}
