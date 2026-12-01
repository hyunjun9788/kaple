// 기기 시간대와 관계없이 한국 시각으로 보여 준다.
const kst = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  month: 'numeric',
  day: 'numeric',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function parts(iso: string) {
  const values = Object.fromEntries(
    kst.formatToParts(new Date(iso)).map((part) => [part.type, part.value]),
  )
  return values as Record<'month' | 'day' | 'weekday' | 'hour' | 'minute', string>
}

/** 12월 4일(금) */
export function formatDate(iso: string) {
  const { month, day, weekday } = parts(iso)
  return `${month}월 ${day}일(${weekday})`
}

/** 12월 4일(금) 19:30 */
export function formatDateTime(iso: string) {
  const { hour, minute } = parts(iso)
  return `${formatDate(iso)} ${hour}:${minute}`
}

export function formatPrice(price: number) {
  return price === 0 ? '무료' : `${price.toLocaleString('ko-KR')}원`
}

/** 목록의 최저가: 99,000원~ */
export function formatMinPrice(price: number) {
  return price === 0 ? formatPrice(price) : `${formatPrice(price)}~`
}
