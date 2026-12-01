import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ScrollToTop } from './components/ScrollToTop'
import { ToastProvider } from './components/Toast'
import { Home } from './pages/Home'
import { Placeholder } from './pages/Placeholder'
import { TicketDetail } from './pages/TicketDetail'

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ToastProvider>
        <main className="app">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/tickets/:ticketId" element={<TicketDetail />} />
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
