import { useEffect, useState } from 'react'
import { ApiError } from '../api/client'
import { requestPhoneCode, verifyPhoneCode } from '../api/endpoints'
import { isValidPhone } from './signupRules'

interface State {
  phone: string
  code: string
  sent: boolean
  /** 아래 시각들은 ms. 0이면 해당 없음 */
  resendAt: number
  expiresAt: number
  token: string
  tokenExpiresAt: number
  message: string
  isError: boolean
}

const initial = (phone: string): State => ({
  phone,
  code: '',
  sent: false,
  resendAt: 0,
  expiresAt: 0,
  token: '',
  tokenExpiresAt: 0,
  message: '',
  isError: false,
})

export function usePhoneVerification(phone: string) {
  const [stored, setState] = useState(() => initial(phone))
  const [busy, setBusy] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  // 번호를 바꾸면 이전 번호의 인증은 버린다.
  const state = stored.phone === phone ? stored : initial(phone)

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [])

  const secondsLeft = (at: number) => Math.max(0, Math.ceil((at - now) / 1000))
  const update = (patch: Partial<State>) => setState({ ...state, ...patch })
  const fail = (message: string, patch: Partial<State> = {}) =>
    update({ ...patch, message, isError: true })

  const after = (seconds: number) => {
    const current = Date.now()
    setNow(current)
    return current + seconds * 1000
  }

  async function run(task: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    try {
      await task()
    } finally {
      setBusy(false)
    }
  }

  const requestCode = () =>
    run(async () => {
      if (!isValidPhone(phone)) {
        fail('010으로 시작하는 11자리 번호를 입력해 주세요.')
        return
      }
      try {
        const result = await requestPhoneCode(phone)
        update({
          sent: true,
          code: '',
          resendAt: after(result.resendAfter),
          expiresAt: after(result.expiresIn),
          message: '인증번호를 보냈습니다. 3분 안에 입력해 주세요.',
          isError: false,
        })
      } catch (cause) {
        const error = cause as ApiError
        // 이미 보낸 번호가 있으면 이어서 입력할 수 있게 한다.
        const tooSoon = error.code === 'RESEND_TOO_SOON'
        fail(
          error.message,
          tooSoon ? { sent: true, resendAt: after(error.retryAfter ?? 30), expiresAt: state.expiresAt || after(180) } : {},
        )
      }
    })

  const verifyCode = () =>
    run(async () => {
      if (!state.sent || state.token || state.code.length !== 6) return
      try {
        const result = await verifyPhoneCode(phone, state.code)
        update({
          token: result.verificationToken,
          tokenExpiresAt: after(result.expiresIn),
          message: '연락처 인증이 완료되었습니다.',
          isError: false,
        })
      } catch (cause) {
        const error = cause as ApiError
        // 다시 요청해야 하는 오류
        const restart = ['CODE_NOT_REQUESTED', 'CODE_EXPIRED', 'TOO_MANY_ATTEMPTS'].includes(error.code)
        fail(
          error.remainingAttempts === undefined
            ? error.message
            : `${error.message} (남은 횟수 ${error.remainingAttempts}회)`,
          restart ? { sent: false, code: '' } : {},
        )
      }
    })

  const tokenExpired = Boolean(state.token) && secondsLeft(state.tokenExpiresAt) === 0
  const codeExpired = state.sent && !state.token && secondsLeft(state.expiresAt) === 0
  const token = tokenExpired ? '' : state.token

  return {
    status: token ? 'verified' : state.sent && !tokenExpired ? 'sent' : 'idle',
    code: state.code,
    token,
    busy,
    resendIn: token ? 0 : secondsLeft(state.resendAt),
    expiresIn: secondsLeft(state.expiresAt),
    message: tokenExpired
      ? '인증 시간이 지났습니다. 다시 인증해 주세요.'
      : codeExpired
        ? '인증번호가 만료되었습니다. 다시 받아 주세요.'
        : state.message,
    isError: tokenExpired || codeExpired || state.isError,
    setCode: (code: string) => update({ code }),
    reset: (message: string) => setState({ ...initial(phone), message, isError: true }),
    requestCode,
    verifyCode,
  } as const
}
