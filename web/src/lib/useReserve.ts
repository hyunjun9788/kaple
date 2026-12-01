import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError } from '../api/client'
import { createReservation } from '../api/endpoints'
import { useToast } from '../components/toastContext'
import { clearDraft, saveDraft, type Draft } from './draft'

// 좌석이나 판매 상태가 바뀌어 상세를 다시 확인해야 하는 오류
const STALE_CODES = ['SOLD_OUT', 'NOT_ENOUGH_SEATS', 'SHOW_NOT_FOUND', 'NOT_ON_SALE_YET']

export function useReserve(ticketId: string, onStale: (draft: Draft) => void) {
  const navigate = useNavigate()
  const toast = useToast()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const pending = useRef(false)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  async function reserve({ showId, quantity, idempotencyKey }: Draft) {
    // 화면이 다시 그려지기 전의 연속 터치도 막는다.
    if (pending.current) return
    pending.current = true
    setSubmitting(true)
    setError('')
    try {
      const reservation = await createReservation(
        { ticketId, showId, quantity },
        idempotencyKey,
      )
      clearDraft(ticketId)
      if (mounted.current) {
        // 뒤로 가기로 같은 예약 화면에 돌아오지 않게 바꿔 넣는다.
        navigate(`/reservations/${reservation.id}/complete`, {
          replace: true,
          state: { reservation },
        })
      } else {
        toast('예약이 완료되었습니다. 내 예약에서 확인해 주세요.')
      }
    } catch (cause) {
      if (!mounted.current) return
      const failure = cause as ApiError
      if (failure.status === 401 && failure.code !== 'UNKNOWN') {
        const query = new URLSearchParams({ returnTo: `/tickets/${ticketId}` })
        toast('다시 로그인해 주세요.')
        navigate(`/login?${query}`, { state: { fromApp: true, reserving: true } })
      } else if (STALE_CODES.includes(failure.code)) {
        setError(failure.message)
        onStale(saveDraft(ticketId, showId, quantity))
      } else if (failure.code === 'IDEMPOTENCY_KEY_REUSED') {
        onStale(saveDraft(ticketId, showId, quantity))
        setError('요청을 새로 준비했습니다. 다시 눌러 주세요.')
      } else {
        // 키를 그대로 두어 다시 눌러도 예약이 한 번만 만들어지게 한다.
        setError(
          failure.status === 0
            ? `${failure.message} 같은 선택으로 다시 눌러도 중복 예약되지 않습니다.`
            : failure.message,
        )
      }
    } finally {
      pending.current = false
      if (mounted.current) setSubmitting(false)
    }
  }

  return { reserve, submitting, error, clearError: () => setError('') }
}
