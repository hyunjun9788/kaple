import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ApiError } from '../api/client'
import { login } from '../api/endpoints'
import { loggedInMessage, type AuthState } from '../auth/returnTo'
import { saveSession } from '../auth/session'
import { Header } from '../components/Header'
import { useToast } from '../components/toastContext'

export function Login() {
  const location = useLocation()
  const state = location.state as AuthState | null
  const toast = useToast()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (submitting) return
    if (!username.trim() || !password) {
      setError('아이디와 비밀번호를 입력해 주세요.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const session = await login({ username: username.trim(), password })
      toast(loggedInMessage(state))
      saveSession(session) // 화면 이동은 GuestOnly가 처리한다.
    } catch (cause) {
      const { message, retryAfter } = cause as ApiError
      setError(retryAfter ? `${message} (${retryAfter}초 후 다시 시도)` : message)
      setSubmitting(false)
    }
  }

  return (
    <>
      <Header title="로그인" back />
      <form className="form" onSubmit={submit} noValidate>
        <h2 className="form-title">로그인</h2>
        <p className="form-lead">아이디와 비밀번호를 입력해 주세요.</p>
        {state?.reserving && (
          <p className="banner">
            예약을 계속하려면 로그인해 주세요. 로그인하면 보던 티켓으로 돌아갑니다.
          </p>
        )}
        <label className="field">
          <span>아이디</span>
          <input
            name="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="아이디"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
          />
        </label>
        <label className="field">
          <span>비밀번호</span>
          <input
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="비밀번호"
            autoComplete="current-password"
          />
        </label>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="button button-primary button-block" disabled={submitting}>
          {submitting ? '로그인 중…' : '로그인'}
        </button>
        <p className="form-foot">
          아직 회원이 아니신가요?{' '}
          <Link to={{ pathname: '/signup', search: location.search }} state={state} replace>
            회원가입
          </Link>
        </p>
      </form>
    </>
  )
}
