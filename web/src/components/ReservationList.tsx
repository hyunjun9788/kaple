import { Link } from 'react-router-dom'
import { getMyReservations } from '../api/endpoints'
import { formatDateTime, formatPrice } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import { Poster } from './Poster'
import { ErrorView, Loading } from './StateView'

export function ReservationList({ userId }: { userId: string }) {
  const { data, error, reload } = useAsync(userId, getMyReservations)

  if (error) return <ErrorView error={error} onRetry={reload} />
  if (!data) return <Loading />
  if (data.items.length === 0) {
    return (
      <div className="state">
        <p>아직 예약한 티켓이 없습니다.</p>
        <Link to="/" className="button button-outline">
          티켓 보러 가기
        </Link>
      </div>
    )
  }

  return (
    <ul className="reservations">
      {data.items.map((item) => (
        <li key={item.id}>
          <Poster src={item.ticket.posterUrl} title={item.ticket.title} />
          <div className="ticket-info">
            <span className={`badge ${item.status === 'CANCELLED' ? 'badge-off' : ''}`}>
              {item.status === 'CANCELLED' ? '취소됨' : '예약 확정'}
            </span>
            <p className="ticket-title clamp">{item.ticket.title}</p>
            <p className="ticket-sub">{formatDateTime(item.show.startsAt)}</p>
            <p className="ticket-sub">{item.ticket.venue}</p>
            <p className="ticket-price">
              {item.quantity}매, {formatPrice(item.totalPrice)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}
