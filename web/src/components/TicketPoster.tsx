import type { Ticket } from '../api/types'
import { Poster } from './Poster'

const STATUS_LABEL = { ON_SALE: null, SOLD_OUT: '매진', COMING_SOON: '오픈 예정' }

/** 매진·오픈 예정 표시를 덧붙인 포스터 */
export function TicketPoster({ ticket, rank }: { ticket: Ticket; rank?: number }) {
  const label = STATUS_LABEL[ticket.status]
  return (
    <div className="ticket-poster">
      <Poster src={ticket.posterUrl} title={ticket.title} />
      {label && <span className="ticket-status">{label}</span>}
      {rank !== undefined && <span className="ticket-rank">{rank}</span>}
    </div>
  )
}
