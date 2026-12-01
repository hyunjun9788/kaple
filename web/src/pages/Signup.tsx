import { useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ApiError } from '../api/client'
import { checkUsername, signup } from '../api/endpoints'
import { loggedInMessage, type AuthState } from '../auth/returnTo'
import { saveSession } from '../auth/session'
import { Header } from '../components/Header'
import { useToast } from '../components/toastContext'
import { formatPhone, formatTimer, validateSignup } from '../lib/signupRules'
import { usePhoneVerification } from '../lib/usePhoneVerification'

type Errors = Record<string, string>

export function Signup() {
  const location = useLocation()
  const state = location.state as AuthState | null
  const toast = useToast()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [checked, setChecked] = useState<{ username: string; available: boolean }>()
  const [submitting, setSubmitting] = useState(false)
  const verification = usePhoneVerification(phone)

  const clearError = (field: string) => setErrors((prev) => ({ ...prev, [field]: '' }))

  // 중복 확인은 편의 기능이다. 실패해도 가입할 때 서버가 다시 확인한다.
  const checkAvailability = async () => {
    if (validateSignup({ name, phone, username, password }).username) return
    try {
      const { available } = await checkUsername(username)
      setChecked({ username, available })
    } catch {
      setChecked(undefined)
    }
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (submitting) return
    const found = validateSignup({ name, phone, username, password })
    if (!verification.token) found.phone ||= '연락처 인증을 완료해 주세요.'
    setErrors(found)
    setFormError('')
    if (Object.values(found).some(Boolean) || !verification.token) return

    setSubmitting(true)
    try {
      const session = await signup({
        name: name.trim(),
        phone,
        username,
        password,
        verificationToken: verification.token,
      })
      toast(loggedInMessage(state, '가입이 완료되었습니다.'))
      saveSession(session) // 화면 이동은 GuestOnly가 처리한다.
    } catch (cause) {
      const error = cause as ApiError
      setErrors(error.fields ?? {})
      if (['PHONE_NOT_VERIFIED', 'VERIFICATION_EXPIRED'].includes(error.code)) {
        verification.reset(error.message)
      } else if (error.status === 0) {
        // 응답을 받지 못했으면 서버에서는 가입이 끝났을 수 있다.
        setFormError(`${error.message} 이미 가입되었을 수 있으니, 다시 실패하면 로그인해 보세요.`)
      } else if (!Object.keys(error.fields ?? {}).length) {
        setFormError(error.message)
      }
      setSubmitting(false)
    }
  }

  const { status, resendIn, expiresIn, busy } = verification
  const verified = status === 'verified'

  return (
    <>
      <Header title="회원가입" back />
      <form className="form" onSubmit={submit} noValidate>
        <h2 className="form-title">회원가입</h2>
        <p className="form-lead">연락처 인증 뒤 아이디와 비밀번호를 정해 주세요.</p>

        <Field
          label="이름"
          name="name"
          value={name}
          placeholder="이름"
          autoComplete="name"
          maxLength={20}
          error={errors.name}
          onChange={(e) => {
            setName(e.target.value)
            clearError('name')
          }}
        />

        <Field
          label="연락처"
          name="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="010-1234-5678"
          value={formatPhone(phone)}
          readOnly={busy}
          error={errors.phone}
          onChange={(e) => {
            setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))
            clearError('phone')
          }}
          action={
            <button
              type="button"
              className="button button-outline"
              disabled={busy || verified || resendIn > 0}
              onClick={verification.requestCode}
            >
              {verified
                ? '인증 완료'
                : resendIn > 0
                  ? `다시 받기 ${resendIn}초`
                  : status === 'idle'
                    ? '인증번호 받기'
                    : '다시 받기'}
            </button>
          }
        />

        {status !== 'idle' && (
          <Field
            label={verified ? '인증번호' : `인증번호 (남은 시간 ${formatTimer(expiresIn)})`}
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="6자리 숫자"
            value={verification.code}
            readOnly={verified}
            // Enter를 눌러도 가입이 아니라 인증번호 확인을 한다.
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return
              e.preventDefault()
              verification.verifyCode()
            }}
            onChange={(e) => verification.setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            action={
              <button
                type="button"
                className="button button-primary"
                disabled={busy || verified || verification.code.length !== 6 || expiresIn === 0}
                onClick={verification.verifyCode}
              >
                확인
              </button>
            }
          />
        )}
        {verification.message && (
          <p className={`field-message ${verification.isError ? 'field-error' : ''}`} role="status">
            {verification.message}
          </p>
        )}

        <Field
          label="아이디"
          name="username"
          placeholder="영문 소문자, 숫자 4~20자"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={20}
          value={username}
          error={
            errors.username ||
            (checked?.username === username && !checked.available ? '이미 사용 중인 아이디입니다.' : '')
          }
          success={
            checked?.username === username && checked.available ? '사용할 수 있는 아이디입니다.' : ''
          }
          onBlur={checkAvailability}
          onChange={(e) => {
            setUsername(e.target.value)
            clearError('username')
          }}
        />

        <Field
          label="비밀번호"
          name="password"
          type="password"
          placeholder="영문, 숫자 포함 8자 이상"
          autoComplete="new-password"
          maxLength={64}
          value={password}
          error={errors.password}
          onChange={(e) => {
            setPassword(e.target.value)
            clearError('password')
          }}
        />

        {formError && (
          <p className="field-error" role="alert">
            {formError}
          </p>
        )}
        <button type="submit" className="button button-primary button-block" disabled={submitting}>
          {submitting ? '가입 중…' : '가입하기'}
        </button>
        <p className="form-foot">
          이미 회원이신가요?{' '}
          <Link to={{ pathname: '/login', search: location.search }} state={state} replace>
            로그인
          </Link>
        </p>
      </form>
    </>
  )
}

function Field({ label, error, success, action, ...input }: InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  success?: string
  action?: ReactNode
}) {
  return (
    <div className="field">
      <label htmlFor={input.name}>{label}</label>
      <div className="field-row">
        <input id={input.name} aria-invalid={Boolean(error)} {...input} />
        {action}
      </div>
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : (
        success && <p className="field-message">{success}</p>
      )}
    </div>
  )
}
