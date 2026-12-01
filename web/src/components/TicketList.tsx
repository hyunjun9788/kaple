import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTickets } from '../api/endpoints'
import type { Category, Ticket, TicketPage } from '../api/types'
import { formatDate, formatMinPrice } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import { Empty, ErrorView, Loading } from './StateView'
import { TicketPoster } from './TicketPoster'

/** category가 바뀌면 key로 새로 만들어 상태를 초기화한다. */
export function TicketList({ category }: { category?: Category }) {
  const first = useAsync(category ?? 'ALL', (signal) => getTickets({ category }, signal))
  const [pages, setPages] = useState<TicketPage[]>([])
  const [moreError, setMoreError] = useState<Error>()
  const loadingMore = useRef(false)
  const sentinel = useRef<HTMLDivElement>(null)

  const cursor = (pages.at(-1) ?? first.data)?.nextCursor

  const loadMore = useCallback(async () => {
    if (!cursor || loadingMore.current) return
    loadingMore.current = true
    setMoreError(undefined)
    try {
      const page = await getTickets({ category, cursor })
      setPages((prev) => [...prev, page])
    } catch (error) {
      setMoreError(error as Error)
    } finally {
      loadingMore.current = false
    }
  }, [category, cursor])

  // 목록 끝이 가까워지면 다음 쪽을 불러온다. 실패하면 버튼으로만 다시 시도한다.
  useEffect(() => {
    const target = sentinel.current
    if (!target || !cursor || moreError) return
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && loadMore(),
      { rootMargin: '200px' },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [cursor, moreError, loadMore])

  if (first.error) return <ErrorView error={first.error} onRetry={first.reload} />
  if (!first.data) return <Loading />

  // 쪽 사이에 순서가 바뀌어도 같은 티켓이 두 번 보이지 않게 한다.
  const items = new Map<string, Ticket>()
  for (const page of [first.data, ...pages]) {
    for (const ticket of page.items) items.set(ticket.id, ticket)
  }
  if (items.size === 0) return <Empty message="해당하는 티켓이 없습니다." />

  return (
    <>
      <ul className="ticket-list">
        {[...items.values()].map((ticket) => (
          <li key={ticket.id}>
            <Link to={`/tickets/${ticket.id}`} className="ticket-row">
              <TicketPoster ticket={ticket} />
              <div className="ticket-info">
                <p className="ticket-category">{ticket.categoryName}</p>
                <p className="ticket-title clamp">{ticket.title}</p>
                <p className="ticket-sub">
                  {ticket.venue}
                  {ticket.nextShowAt && `, ${formatDate(ticket.nextShowAt)}부터`}
                </p>
                <p className="ticket-price">{formatMinPrice(ticket.minPrice)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {moreError ? (
        <ErrorView error={moreError} onRetry={loadMore} />
      ) : (
        cursor && (
          <div ref={sentinel}>
            <Loading />
          </div>
        )
      )}
    </>
  )
}
