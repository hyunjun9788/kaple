// 예약 선택값. 로그인·회원가입이나 새로고침 뒤에도 이어서 예약할 수 있게 저장한다.
export interface Draft {
  showId: string
  quantity: number
  /** 같은 선택을 다시 보낼 때 예약이 한 번만 만들어지게 하는 키 */
  idempotencyKey: string
}

const storageKey = (ticketId: string) => `draft:${ticketId}`

export function loadDraft(ticketId: string): Draft | null {
  try {
    return JSON.parse(sessionStorage.getItem(storageKey(ticketId)) ?? 'null') as Draft | null
  } catch {
    return null
  }
}

/** 선택이 바뀔 때마다 호출한다. 다른 내용의 요청이므로 키를 새로 만든다. */
export function saveDraft(ticketId: string, showId: string, quantity: number): Draft {
  const draft = { showId, quantity, idempotencyKey: createKey() }
  sessionStorage.setItem(storageKey(ticketId), JSON.stringify(draft))
  return draft
}

export function clearDraft(ticketId: string) {
  sessionStorage.removeItem(storageKey(ticketId))
}

// crypto.randomUUID는 http 주소(휴대폰에서 개발 서버 접속)에서는 쓸 수 없다.
function createKey() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
}
