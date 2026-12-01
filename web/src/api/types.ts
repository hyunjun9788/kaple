export type Category = 'CONCERT' | 'MUSICAL' | 'EXHIBITION' | 'SPORTS'
export type TicketStatus = 'ON_SALE' | 'SOLD_OUT' | 'COMING_SOON'

export interface Ticket {
  id: string
  title: string
  category: Category
  categoryName: string
  venue: string
  posterUrl: string | null
  minPrice: number
  status: TicketStatus
  remaining: number
  nextShowAt: string | null
}

export interface PopularTicket extends Ticket {
  rank: number
}

export interface Show {
  id: string
  startsAt: string
  price: number
  remaining: number
}

export interface TicketDetail extends Ticket {
  description: string
  notice: string
  maxPerOrder: number
  saleOpensAt: string | null
  shows: Show[]
}

export interface TicketPage {
  items: Ticket[]
  nextCursor: string | null
  total: number
}

export interface User {
  id: string
  username: string
  name: string
  phone: string
  createdAt: string
}

export interface Tokens {
  accessToken: string
  refreshToken: string
}

export interface AuthResponse extends Tokens {
  user: User
}

export interface Reservation {
  id: string
  status: 'CONFIRMED' | 'CANCELLED'
  quantity: number
  unitPrice: number
  totalPrice: number
  createdAt: string
  cancelledAt: string | null
  ticket: Pick<Ticket, 'id' | 'title' | 'category' | 'venue' | 'posterUrl'>
  show: Pick<Show, 'id' | 'startsAt'>
}
