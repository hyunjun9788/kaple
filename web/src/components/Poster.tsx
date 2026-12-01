import { useState } from 'react'

/** 포스터가 없거나(null) 불러오지 못하면 대체 화면을 보여 준다. */
export function Poster({ src, title, className = '' }: {
  src: string | null
  title: string
  className?: string
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  if (!src || failedSrc === src) {
    return (
      <div className={`poster poster-empty ${className}`} role="img" aria-label={`${title} 포스터 없음`}>
        포스터 준비 중
      </div>
    )
  }
  return (
    <img
      className={`poster ${className}`}
      src={src}
      alt={`${title} 포스터`}
      loading="lazy"
      onError={() => setFailedSrc(src)}
    />
  )
}
