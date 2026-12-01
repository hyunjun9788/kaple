import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { ToastContext } from './toastContext'

export function ToastProvider({ children }: { children: ReactNode }) {
  // 같은 문구를 다시 띄워도 시간이 새로 시작되도록 객체로 저장한다.
  const [toast, setToast] = useState<{ message: string } | null>(null)
  const show = useCallback((message: string) => setToast({ message }), [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(timer)
  }, [toast])

  return (
    <ToastContext value={show}>
      {children}
      <div className="toast-area" aria-live="polite">
        {toast && <div className="toast">{toast.message}</div>}
      </div>
    </ToastContext>
  )
}
