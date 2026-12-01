/** 로그인·회원가입 화면에 넘기는 방문 기록 상태 */
export interface AuthState {
  /** 앱 안의 화면에서 이동해 온 경우 */
  fromApp?: boolean
  /** 예약하기를 눌러서 온 경우 */
  reserving?: boolean
}

/** 외부 사이트로 보내지 않도록 앱 안의 경로만 허용한다. */
export function safeReturnTo(value: string | null) {
  if (!value?.startsWith('/')) return '/'
  const url = new URL(value, window.location.origin)
  if (url.origin !== window.location.origin || url.pathname.startsWith('//')) return '/'
  return url.pathname + url.search
}

export function loggedInMessage(state: AuthState | null, done = '로그인되었습니다.') {
  return state?.reserving ? `${done} 예약을 이어서 진행해 주세요.` : done
}
