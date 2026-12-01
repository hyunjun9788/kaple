import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { GuestOnly, RequireAuth } from './auth/guards'
import { ScrollToTop } from './components/ScrollToTop'
import { ToastProvider } from './components/Toast'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { MyReservations } from './pages/MyReservations'
import { NotFound } from './pages/NotFound'
import { ReservationComplete } from './pages/ReservationComplete'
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
            <Route path="/reservations/:id/complete" element={<RequireAuth><ReservationComplete /></RequireAuth>} />
            <Route path="/my" element={<RequireAuth><MyReservations /></RequireAuth>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </ToastProvider>
    </BrowserRouter>
  )
}
