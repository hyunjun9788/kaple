import { Link, useLocation, useParams } from 'react-router-dom'
import { getReservation } from '../api/endpoints'
import type { Reservation } from '../api/types'
import { Header } from '../components/Header'
import { ErrorView, Loading } from '../components/StateView'
import { formatDateTime, formatPrice } from '../lib/format'
import { useAsync } from '../lib/useAsync'

export function ReservationComplete() {
  const { id = '' } = useParams()
  const passed = (useLocation().state as { reservation?: Reservation } | null)?.reservation
  // 예약 직후에는 받은 결과를 쓰고, 새로고침 등으로 없으면 다시 조회한다.
  const { data, error, reload } = useAsync(id, (signal) =>
    passed?.id === id ? Promise.resolve(passed) : getReservation(id, signal),
  )

  return (
    <>
      <Header title="예약 완료" />
      {error ? (
        <ErrorView error={error} onRetry={reload} />
      ) : !data ? (
        <Loading />
      ) : (
        <div className="complete">
          <div className="complete-icon" aria-hidden="true">
            ✓
          </div>
          <h2>예약이 완료되었습니다</h2>
          <p>예약 내역은 내 예약에서 다시 볼 수 있습니다.</p>
          <dl className="summary">
            <dt>예약 번호</dt>
            <dd>{data.id}</dd>
            <dt>티켓</dt>
            <dd>{data.ticket.title}</dd>
            <dt>일시</dt>
            <dd>{formatDateTime(data.show.startsAt)}</dd>
            <dt>장소</dt>
            <dd>{data.ticket.venue}</dd>
            <dt>매수</dt>
            <dd>{data.quantity}매</dd>
            <dt>결제 금액</dt>
            <dd>{formatPrice(data.totalPrice)}</dd>
          </dl>
        </div>
      )}
      <div className="complete-actions">
        <Link to="/" replace className="button button-outline">
          홈으로
        </Link>
        <Link to="/my" className="button button-primary">
          내 예약 보기
        </Link>
      </div>
    </>
  )
}
