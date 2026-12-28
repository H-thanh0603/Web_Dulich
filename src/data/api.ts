import type { AdminData, BookingRequest, Catalog, PublicBooking } from './booking'
import type { TravelerReview } from './travelData'
import type { ChatReply, ChatTurn, JevResult } from './intent'

async function request<T>(path: string, method: string, body?: unknown): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) {
    throw new ApiError(response.status, data?.error ?? 'Không kết nối được với hệ thống. Vui lòng thử lại.')
  }
  return data as T
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export const api = {
  chat: (messages: ChatTurn[]) => request<ChatReply>('/chat', 'POST', { messages }),
  intent: (query: string) => request<JevResult>('/intent', 'POST', { query }),
  catalog: () => request<Catalog>('/catalog', 'GET'),
  availability: (checkIn: string, checkOut: string) =>
    request<Record<string, number>>(`/availability?${new URLSearchParams({ checkIn, checkOut })}`, 'GET'),
  book: (data: BookingRequest) => request<PublicBooking>('/bookings', 'POST', data),
  lookup: (code: string, phone: string) => request<PublicBooking>('/lookup', 'POST', { code, phone }),
  cabin: (city: string, destination: string, checkIn: string, checkOut: string) =>
    request<{ occupied: string[] }>(`/cabin?${new URLSearchParams({ city, destination, checkIn, checkOut })}`, 'GET'),
  submitReview: (review: Pick<TravelerReview, 'author' | 'destination' | 'rating' | 'content'>) =>
    request<{ ok: true }>('/reviews', 'POST', review),
  admin: () => request<AdminData>('/admin', 'GET'),
  login: (key: string) => request<AdminData>('/admin/login', 'POST', { key }),
  logout: () => request<{ ok: true }>('/admin/logout', 'POST', {}),
  adminAction: (action: string, body: object) => request<AdminData>('/admin', 'POST', { action, ...body }),
}
