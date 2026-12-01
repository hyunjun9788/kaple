import { useSearchParams } from 'react-router-dom'
import type { Category } from '../api/types'
import { Header } from '../components/Header'
import { PopularTickets } from '../components/PopularTickets'
import { TicketList } from '../components/TicketList'

const CATEGORIES: { value?: Category; label: string }[] = [
  { label: '전체' },
  { value: 'CONCERT', label: '콘서트' },
  { value: 'MUSICAL', label: '뮤지컬' },
  { value: 'EXHIBITION', label: '전시' },
  { value: 'SPORTS', label: '스포츠' },
]

export function Home() {
  const [params, setParams] = useSearchParams()
  const category = CATEGORIES.find((c) => c.value === params.get('category'))?.value

  return (
    <>
      <Header />
      <PopularTickets />
      <section className="section">
        <h2 className="section-title">전체 티켓</h2>
        <div className="chips">
          {CATEGORIES.map(({ value, label }) => (
            <button
              key={label}
              type="button"
              className="chip"
              aria-pressed={value === category}
              // 필터를 바꾼 것은 방문 기록에 쌓지 않는다.
              onClick={() => setParams(value ? { category: value } : {}, { replace: true })}
            >
              {label}
            </button>
          ))}
        </div>
        <TicketList key={category ?? 'ALL'} category={category} />
      </section>
    </>
  )
}
