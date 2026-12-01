import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { getTicket } from '../api/endpoints'
import type { TicketDetail as Ticket } from '../api/types'
import { useSession } from '../auth/session'
import { Header } from '../components/Header'
import { Poster } from '../components/Poster'
import { ErrorView, Loading } from '../components/StateView'
import { useToast } from '../components/toastContext'
import { loadDraft, saveDraft } from '../lib/draft'
import { formatDateTime, formatPrice } from '../lib/format'
import { useAsync } from '../lib/useAsync'

export function TicketDetail() {
  const { ticketId = '' } = useParams()
  const { data, error, reload } = useAsync(ticketId, (signal) => getTicket(ticketId, signal))
  const notFound = error instanceof ApiError && error.status === 404

  return (
    <>
      <Header title="티켓 상세" back />
      {data ? (
        <Booking key={data.id} ticket={data} />
      ) : notFound ? (
        <div className="state">
          <p>{error.message}</p>
          <Link to="/" replace className="button button-outline">
            홈으로
          </Link>
        </div>
      ) : error ? (
        <ErrorView error={error} onRetry={reload} />
      ) : (
        <Loading />
      )}
    </>
  )
}

function Booking({ ticket }: { ticket: Ticket }) {
  const session = useSession()
  const navigate = useNavigate()
  const toast = useToast()
  const [draft, setDraft] = useState(() => loadDraft(ticket.id))
  // 화면에 들어온 시각을 기준으로 지난 회차를 막는다.
  const [now] = useState(() => Date.now())

  const onSale = ticket.status === 'ON_SALE'
  const isOpen = (show: Ticket['shows'][number]) =>
    onSale && show.remaining > 0 && new Date(show.startsAt).getTime() > now

  // 저장해 둔 선택은 지금의 잔여석에 맞춰 보정한다.
  const selected = ticket.shows.find((show) => show.id === draft?.showId && isOpen(show))
  const maxQuantity = Math.min(ticket.maxPerOrder, selected?.remaining ?? ticket.maxPerOrder)
  const quantity = Math.max(1, Math.min(draft?.quantity ?? 1, maxQuantity))
  const lostSelection = onSale && Boolean(draft) && !selected

  const select = (showId: string, count: number) => setDraft(saveDraft(ticket.id, showId, count))

  const prices = ticket.shows.map((show) => show.price)
  const low = prices.length ? Math.min(...prices) : ticket.minPrice
  const high = prices.length ? Math.max(...prices) : ticket.minPrice

  const reserve = () => {
    if (!selected) return
    // 보정된 값이 저장된 값과 다르면 다시 저장한다.
    if (draft?.quantity !== quantity) select(selected.id, quantity)
    if (!session) {
      const query = new URLSearchParams({ returnTo: `/tickets/${ticket.id}` })
      navigate(`/login?${query}`, { state: { fromApp: true, reserving: true } })
      return
    }
    toast('예약 요청은 다음 단계에서 연결합니다.')
  }

  const buttonLabel =
    ticket.status === 'SOLD_OUT' ? '매진' : !onSale ? '오픈 예정' : selected ? '예약하기' : '회차를 선택해 주세요'

  return (
    <>
      <div className="detail">
        <div className="detail-top">
          <Poster src={ticket.posterUrl} title={ticket.title} className="detail-poster" />
          <div>
            <p className="ticket-category">{ticket.categoryName}</p>
            <h2 className="detail-title">{ticket.title}</h2>
            <p className="detail-venue">{ticket.venue}</p>
            <p className="ticket-price">
              {low === high ? formatPrice(low) : `${formatPrice(low)} ~ ${formatPrice(high)}`}
            </p>
          </div>
        </div>

        {ticket.status === 'SOLD_OUT' && <p className="banner">전 회차가 매진되었습니다.</p>}
        {ticket.status === 'COMING_SOON' && (
          <p className="banner">
            {ticket.saleOpensAt
              ? `${formatDateTime(ticket.saleOpensAt)}에 예매가 열립니다.`
              : '예매 오픈 예정입니다.'}
          </p>
        )}

        <p className="description">{ticket.description}</p>

        <h3 className="detail-heading">회차 선택</h3>
        {lostSelection && (
          <p className="banner" role="alert">
            선택했던 회차는 지금 예약할 수 없습니다. 다시 선택해 주세요.
          </p>
        )}
        {ticket.shows.length === 0 && <p className="detail-venue">예약할 수 있는 회차가 없습니다.</p>}
        <ul className="shows">
          {ticket.shows.map((show) => (
            <li key={show.id}>
              <label className="show">
                <input
                  type="radio"
                  name="show"
                  checked={selected?.id === show.id}
                  disabled={!isOpen(show)}
                  onChange={() => select(show.id, Math.min(quantity, show.remaining))}
                />
                <span className="show-info">
                  <strong>{formatDateTime(show.startsAt)}</strong>
                  <span className="ticket-sub">
                    {show.remaining === 0 ? '매진' : `잔여 ${show.remaining}석`}
                  </span>
                </span>
                <strong>{formatPrice(show.price)}</strong>
              </label>
            </li>
          ))}
        </ul>

        {onSale && (
          <>
            <h3 className="detail-heading">매수</h3>
            <div className="quantity">
              <span className="ticket-sub">
                {selected && selected.remaining < ticket.maxPerOrder
                  ? `남은 좌석 ${selected.remaining}매까지`
                  : `한 번에 ${ticket.maxPerOrder}매까지`}
              </span>
              <button
                type="button"
                aria-label="매수 줄이기"
                disabled={!selected || quantity <= 1}
                onClick={() => selected && select(selected.id, quantity - 1)}
              >
                −
              </button>
              <output>{quantity}</output>
              <button
                type="button"
                aria-label="매수 늘리기"
                disabled={!selected || quantity >= maxQuantity}
                onClick={() => selected && select(selected.id, quantity + 1)}
              >
                +
              </button>
            </div>
          </>
        )}

        <p className="notice">{ticket.notice}</p>
      </div>

      <div className="pay-bar">
        <div>
          <p className="ticket-sub">총 결제 금액</p>
          <p className="pay-total">{selected ? formatPrice(selected.price * quantity) : '-'}</p>
        </div>
        <button type="button" className="button button-primary" disabled={!selected} onClick={reserve}>
          {buttonLabel}
        </button>
      </div>
    </>
  )
}
