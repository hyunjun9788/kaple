import type { ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useSession } from '../auth/session'

export function Header({ title, back = false }: { title?: ReactNode; back?: boolean }) {
  const session = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const onAuthPage = ['/login', '/signup'].includes(location.pathname)

  // 주소로 바로 들어온 경우에는 돌아갈 기록이 없으므로 홈으로 간다.
  const goBack = () =>
    window.history.state?.idx > 0 ? navigate(-1) : navigate('/', { replace: true })

  return (
    <header className="header">
      {back && (
        <button type="button" className="header-back" onClick={goBack} aria-label="뒤로 가기">
          ‹
        </button>
      )}
      {title ? (
        <h1 className="header-title">{title}</h1>
      ) : (
        <Link to="/" className="logo">
          TICKET<span>.</span>
        </Link>
      )}
      {!onAuthPage && location.pathname !== '/my' && (
        <Link
          className="header-link"
          to={
            session
              ? '/my'
              : `/login?${new URLSearchParams({ returnTo: location.pathname + location.search })}`
          }
          state={{ fromApp: true }}
        >
          {session ? '내 예약' : '로그인'}
        </Link>
      )}
    </header>
  )
}
