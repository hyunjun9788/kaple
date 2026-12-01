export function Loading() {
  return (
    <div className="state" role="status">
      <div className="spinner" />
      <p>불러오는 중입니다.</p>
    </div>
  )
}

export function ErrorView({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="state" role="alert">
      <p>{error.message}</p>
      <button type="button" className="button button-outline" onClick={onRetry}>
        다시 시도
      </button>
    </div>
  )
}

export function Empty({ message }: { message: string }) {
  return (
    <div className="state">
      <p>{message}</p>
    </div>
  )
}
