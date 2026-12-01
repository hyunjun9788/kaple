import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ToastProvider } from './components/Toast'
import { Placeholder } from './pages/Placeholder'

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <main className="app">
          <Routes>
            <Route path="/" element={<Placeholder back={false} />} />
            <Route path="/tickets/:ticketId" element={<Placeholder title="티켓 상세" />} />
            <Route path="/login" element={<Placeholder title="로그인" />} />
            <Route path="/signup" element={<Placeholder title="회원가입" />} />
            <Route path="/reservations/:id/complete" element={<Placeholder title="예약 완료" />} />
            <Route path="/my" element={<Placeholder title="내 예약" />} />
            <Route path="*" element={<Placeholder title="없는 페이지" />} />
          </Routes>
        </main>
      </ToastProvider>
    </BrowserRouter>
  )
}
