import { logout } from '../api/endpoints'
import { signOut, useSession } from '../auth/session'
import { Header } from '../components/Header'
import { ReservationList } from '../components/ReservationList'
import { useToast } from '../components/toastContext'

export function MyReservations() {
  const session = useSession()
  const toast = useToast()

  const handleLogout = () => {
    if (!session) return
    // 서버 요청이 실패해도 이 기기에서는 로그아웃한다.
    logout(session.refreshToken).catch(() => {})
    signOut()
    toast('로그아웃되었습니다.')
  }

  return (
    <>
      <Header title="내 예약" back />
      <div className="my-user">
        <p>
          <strong>{session?.user.name}</strong> 님의 예약 내역입니다.
        </p>
        <button type="button" className="link-button" onClick={handleLogout}>
          로그아웃
        </button>
      </div>
      {session && <ReservationList userId={session.user.id} />}
    </>
  )
}
