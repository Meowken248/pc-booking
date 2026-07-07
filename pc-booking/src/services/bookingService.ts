import type { Booking, CreateBookingPayload } from '../types/pc'

const formatDateTime = (date: Date) =>
  new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour12: false,
  }).format(date)

export const createBooking = async (payload: CreateBookingPayload): Promise<Booking> => {
  const start = new Date()
  const end = new Date(start.getTime() + payload.durationMinutes * 60_000)

  return {
    id: crypto.randomUUID(),
    ...payload,
    startTime: formatDateTime(start),
    endTime: formatDateTime(end),
  }
}
