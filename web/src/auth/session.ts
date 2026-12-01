import { useSyncExternalStore } from 'react'
import type { AuthResponse } from '../api/types'

// 토큰은 새로고침 후에도 유지해야 해서 localStorage에 둔다.
const KEY = 'ticket.session'

export type Session = AuthResponse

const listeners = new Set<() => void>()
let cachedRaw: string | null = null
let cached: Session | null = null

export function getSession(): Session | null {
  const raw = localStorage.getItem(KEY)
  // useSyncExternalStore는 값이 같으면 같은 객체를 받아야 한다.
  if (raw !== cachedRaw) {
    cachedRaw = raw
    try {
      cached = raw ? (JSON.parse(raw) as Session) : null
    } catch {
      cached = null
    }
  }
  return cached
}

export function saveSession(session: Session) {
  localStorage.setItem(KEY, JSON.stringify(session))
  listeners.forEach((notify) => notify())
}

let signingOut = false

/** 사용자가 직접 로그아웃한 경우 */
export function signOut() {
  signingOut = true
  clearSession()
}

export const isSigningOut = () => signingOut
export const resetSigningOut = () => {
  signingOut = false
}

export function clearSession() {
  localStorage.removeItem(KEY)
  listeners.forEach((notify) => notify())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // 다른 탭의 로그인·로그아웃도 반영한다.
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

export function useSession() {
  return useSyncExternalStore(subscribe, getSession)
}
