import { Link } from 'react-router-dom'
import { Header } from '../components/Header'

export function NotFound() {
  return (
    <>
      <Header title="없는 페이지" back />
      <div className="state">
        <p>페이지를 찾을 수 없습니다.</p>
        <Link to="/" replace className="button button-outline">
          홈으로
        </Link>
      </div>
    </>
  )
}
