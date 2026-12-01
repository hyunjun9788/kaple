import { Link } from 'react-router-dom'
import { getPopularTickets } from '../api/endpoints'
import { formatMinPrice } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import { Empty, ErrorView, Loading } from './StateView'
import { TicketPoster } from './TicketPoster'

export function PopularTickets() {
  const { data, error, reload } = useAsync('popular', getPopularTickets)

  return (
    <section className="section">
      <h2 className="section-title">지금 인기 티켓</h2>
      {error ? (
        <ErrorView error={error} onRetry={reload} />
      ) : !data ? (
        <Loading />
      ) : data.items.length === 0 ? (
        <Empty message="인기 티켓이 없습니다." />
      ) : (
        <ul className="popular">
          {data.items.map((ticket) => (
            <li key={ticket.id}>
              <Link to={`/tickets/${ticket.id}`}>
                <TicketPoster ticket={ticket} rank={ticket.rank} />
                <p className="popular-title clamp">{ticket.title}</p>
                <p className="ticket-sub ellipsis">{ticket.venue}</p>
                <p className="ticket-price">{formatMinPrice(ticket.minPrice)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
