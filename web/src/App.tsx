import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { GuestOnly, RequireAuth } from './auth/guards'
import { ScrollToTop } from './components/ScrollToTop'
import { ToastProvider } from './components/Toast'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { MyReservations } from './pages/MyReservations'
import { Placeholder } from './pages/Placeholder'
import { Signup } from './pages/Signup'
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
            <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
            <Route path="/signup" element={<GuestOnly><Signup /></GuestOnly>} />
            <Route path="/reservations/:id/complete" element={<RequireAuth><Placeholder title="예약 완료" /></RequireAuth>} />
            <Route path="/my" element={<RequireAuth><MyReservations /></RequireAuth>} />
            <Route path="*" element={<Placeholder title="없는 페이지" />} />
          </Routes>
        </main>
      </ToastProvider>
    </BrowserRouter>
  )
}
