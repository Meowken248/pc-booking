export type PC = {
  id: string
  name: string
  cpu: string
  ram: string
  gpu: string
  pricePerHour: number
  image: string
}

export type Booking = {
  id: string
  pc: PC
  durationMinutes: number
  total: number
  paymentMethod: string
  startTime: string
  endTime: string
}

export type CreateBookingPayload = {
  pc: PC
  durationMinutes: number
  total: number
  paymentMethod: string
}
