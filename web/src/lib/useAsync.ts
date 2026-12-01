import { useCallback, useEffect, useRef, useState } from 'react'

interface Result<T> {
  key: string
  version: number
  data?: T
  error?: Error
}

/**
 * key가 바뀌면 다시 불러온다. 늦게 도착한 이전 응답은 버린다.
 * reload 중이거나 reload가 실패해도 기존 데이터는 유지한다.
 */
export function useAsync<T>(key: string, load: (signal: AbortSignal) => Promise<T>) {
  const [result, setResult] = useState<Result<T>>()
  const [version, setVersion] = useState(0)
  const loadRef = useRef(load)

  useEffect(() => {
    loadRef.current = load
  })

  useEffect(() => {
    const controller = new AbortController()
    loadRef.current(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ key, version, data })
      },
      (error: Error) => {
        if (controller.signal.aborted) return
        setResult((prev) => ({
          key,
          version,
          error,
          data: prev?.key === key ? prev.data : undefined,
        }))
      },
    )
    return () => controller.abort()
  }, [key, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const sameKey = result?.key === key
  const loading = !sameKey || result.version !== version

  return {
    data: sameKey ? result.data : undefined,
    error: loading ? undefined : result.error,
    loading,
    reload,
  }
}
