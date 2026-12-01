import { request } from './client'
import type {
  AuthResponse,
  Category,
  PopularTicket,
  Reservation,
  TicketDetail,
  TicketPage,
} from './types'

export const getPopularTickets = (signal?: AbortSignal) =>
  request<{ items: PopularTicket[] }>('/v1/tickets/popular', { signal })

export function getTickets(
  { category, cursor }: { category?: Category; cursor?: string },
  signal?: AbortSignal,
) {
  const query = new URLSearchParams()
  if (category) query.set('category', category)
  if (cursor) query.set('cursor', cursor)
  return request<TicketPage>(`/v1/tickets?${query}`, { signal })
}

export const getTicket = (id: string, signal?: AbortSignal) =>
  request<TicketDetail>(`/v1/tickets/${encodeURIComponent(id)}`, { signal })

export const requestPhoneCode = (phone: string) =>
  request<{ expiresIn: number; resendAfter: number }>('/v1/auth/phone/request', {
    method: 'POST',
    body: { phone },
  })

export const verifyPhoneCode = (phone: string, code: string) =>
  request<{ verificationToken: string; expiresIn: number }>('/v1/auth/phone/verify', {
    method: 'POST',
    body: { phone, code },
  })

export const checkUsername = (username: string, signal?: AbortSignal) =>
  request<{ available: boolean }>(
    `/v1/auth/check-username?${new URLSearchParams({ username })}`,
    { signal },
  )

export const signup = (body: {
  name: string
  phone: string
  username: string
  password: string
  verificationToken: string
}) => request<AuthResponse>('/v1/auth/signup', { method: 'POST', body })

export const login = (body: { username: string; password: string }) =>
  request<AuthResponse>('/v1/auth/login', { method: 'POST', body })

export const logout = (refreshToken: string) =>
  request<void>('/v1/auth/logout', { method: 'POST', body: { refreshToken } })

export const createReservation = (
  body: { ticketId: string; showId: string; quantity: number },
  idempotencyKey: string,
) =>
  request<Reservation>('/v1/reservations', {
    method: 'POST',
    body,
    auth: true,
    headers: { 'Idempotency-Key': idempotencyKey },
  })

export const getMyReservations = (signal?: AbortSignal) =>
  request<{ items: Reservation[] }>('/v1/me/reservations', { auth: true, signal })

export const getReservation = (id: string, signal?: AbortSignal) =>
  request<Reservation>(`/v1/reservations/${encodeURIComponent(id)}`, { auth: true, signal })
