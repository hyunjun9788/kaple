import { useEffect, useRef, type ReactNode } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { safeReturnTo, type AuthState } from './returnTo'
import { isSigningOut, resetSigningOut, useSession } from './session'

/** 로그인이 필요한 화면 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const session = useSession()
  const { pathname } = useLocation()
  useEffect(() => resetSigningOut, [])

  if (session) return children
  // 직접 로그아웃하면 홈으로, 로그인이 만료됐으면 로그인 후 이 화면으로 돌아온다.
  if (isSigningOut()) return <Navigate to="/" replace />
  return <Navigate to={`/login?${new URLSearchParams({ returnTo: pathname })}`} replace />
}

/** 로그인·회원가입 화면. 로그인 상태가 되면 보던 화면으로 돌려보낸다. */
export function GuestOnly({ children }: { children: ReactNode }) {
  const session = useSession()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const state = useLocation().state as AuthState | null
  const returned = useRef(false)

  useEffect(() => {
    if (!session || returned.current) return
    returned.current = true
    // 앱 안에서 왔으면 한 칸 뒤가 보던 화면이다. 기록에 로그인 화면이 남지 않는다.
    if (state?.fromApp) navigate(-1)
    else navigate(safeReturnTo(params.get('returnTo')), { replace: true })
  }, [session, state, params, navigate])

  return session ? null : children
}
