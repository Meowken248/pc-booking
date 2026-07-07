import { useMemo, useState, useEffect } from 'react'
import bgImage from './assets/img/bg/bg.jpg'
import { pcs } from './constants/pcs'
import { createBooking } from './services/bookingService'
import type { Booking, PC } from './types/pc'
import './App.css'

type Screen = 'select' | 'rent' | 'success'

type PaymentMethod = {
  id: string
  name: string
  detail: string
  markClass: string
}

const paymentMethods: PaymentMethod[] = [
  { id: 'wallet', name: 'Số dư ví', detail: '$5.60', markClass: 'wallet-mark' },
  { id: 'momo', name: 'MoMo', detail: 'Ví điện tử', markClass: 'momo-mark' },
  { id: 'bank', name: 'Thẻ ngân hàng', detail: 'Visa / Mastercard', markClass: 'bank-mark' },
]

const formatMoney = (value: number) => `$${value.toFixed(2)}`
const clampHours = (value: number) => Math.max(1, Math.floor(value || 1))

function App() {
  const [screen, setScreen] = useState<Screen>('select')
  const [selectedPC, setSelectedPC] = useState<PC>(pcs[0])
  const [hours, setHours] = useState(1)
  const [minutes, setMinutes] = useState(0)
  const [selectedPaymentId, setSelectedPaymentId] = useState(paymentMethods[0].id)
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [booking, setBooking] = useState<Booking | null>(null)
  const [remainingSeconds, setRemainingSeconds] = useState(0)

  useEffect(() => {
    if (screen === 'success') {
      const timer = setInterval(() => {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timer)
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [screen])

  const selectedPayment = paymentMethods.find((method) => method.id === selectedPaymentId) ?? paymentMethods[0]
  const totalHours = useMemo(() => hours + minutes / 60, [hours, minutes])
  const estimate = useMemo(
    () => Number((selectedPC.pricePerHour * totalHours).toFixed(2)),
    [selectedPC.pricePerHour, totalHours],
  )

  const openRent = (pc: PC) => {
    setSelectedPC(pc)
    setScreen('rent')
  }

  const updateHours = (value: number) => {
    setHours(clampHours(value))
  }

  const confirmRent = async () => {
    const durationMins = hours * 60 + minutes
    const nextBooking = await createBooking({
      pc: selectedPC,
      durationMinutes: durationMins,
      total: estimate,
      paymentMethod: selectedPayment.name,
    })
    setBooking(nextBooking)
    setRemainingSeconds(durationMins * 60)
    setScreen('success')
  }

  const goBack = () => {
    if (screen === 'success') {
      setBooking(null)
    }
    setScreen('select')
  }

  const displayHours = Math.floor(remainingSeconds / 3600)
  const displayMinutes = Math.floor((remainingSeconds % 3600) / 60)
  const displaySeconds = remainingSeconds % 60

  return (
    <main className="booking-shell" style={{ '--room-bg': `url(${bgImage})` } as React.CSSProperties}>
      <div className="scene-frame">
        <button className="back-button" type="button" onClick={goBack} aria-label="Quay lại">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
        </button>

        {screen === 'select' && (
          <section className="select-screen screen-panel" aria-labelledby="select-title">
            <header className="screen-header">
              <h1 id="select-title">Chọn máy</h1>
              <p>Chọn một máy để thuê</p>
            </header>

            <div className="pc-grid">
              {pcs.map((pc) => (
                <button
                  key={pc.id}
                  className={`pc-card ${selectedPC.id === pc.id ? 'is-active' : ''}`}
                  type="button"
                  onClick={() => openRent(pc)}
                >
                  <span className="card-plus" aria-hidden="true">+</span>
                  <strong>{pc.name}</strong>
                  <span className="pc-image-wrap">
                    <img src={pc.image} alt={pc.name} />
                  </span>
                  <dl className="pc-specs">
                    <div><dt>CPU</dt><dd>{pc.cpu}</dd></div>
                    <div><dt>RAM</dt><dd>{pc.ram}</dd></div>
                    <div><dt>GPU</dt><dd>{pc.gpu}</dd></div>
                  </dl>
                  <span className="pc-price">{formatMoney(pc.pricePerHour)} <small>/ giờ</small></span>
                </button>
              ))}
            </div>

            <button className="ghost-action refresh-action" type="button">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '8px'}}><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
              Làm mới danh sách
            </button>
          </section>
        )}

        {screen === 'rent' && (
          <section className="rent-screen screen-panel" aria-labelledby="rent-title">
            <header className="screen-header">
              <h1 id="rent-title">Thuê máy</h1>
            </header>

            <div className="rent-layout">
              <article className="pc-card detail-card is-active">
                <span className="mini-back" aria-hidden="true">‹</span>
                <strong>{selectedPC.name}</strong>
                <span className="pc-image-wrap">
                  <img src={selectedPC.image} alt={selectedPC.name} />
                </span>
                <dl className="pc-specs">
                  <div><dt>CPU</dt><dd>{selectedPC.cpu}</dd></div>
                  <div><dt>RAM</dt><dd>{selectedPC.ram}</dd></div>
                  <div><dt>GPU</dt><dd>{selectedPC.gpu}</dd></div>
                </dl>
                <span className="pc-price">{formatMoney(selectedPC.pricePerHour)} <small>/ giờ</small></span>
              </article>

              <article className="rent-form glass-panel">
                <h2>Chi tiết thuê</h2>
                <label htmlFor="rent-hours">Thời gian thuê</label>
                <div className="time-stepper" id="time-stepper">
                  <button type="button" onClick={() => updateHours(hours - 1)}>-</button>
                  <input
                    id="rent-hours"
                    type="number"
                    min="1"
                    value={hours}
                    onChange={(event) => updateHours(Number(event.target.value))}
                    aria-label="Số giờ thuê"
                  />
                  <span>:</span>
                  <button className="minute-value" type="button" onClick={() => setMinutes(minutes === 45 ? 0 : minutes + 15)}>
                    {String(minutes).padStart(2, '0')}
                  </button>
                  <button type="button" onClick={() => updateHours(hours + 1)}>+</button>
                  <em>giờ</em>
                </div>

                <div className="summary-line">
                  <span>Ước tính</span>
                  <strong>{formatMoney(estimate)}</strong>
                </div>

                <label id="payment-method-label">Phương thức thanh toán</label>
                <div
                  className={`payment-select ${isPaymentOpen ? 'is-open' : ''}`}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) {
                      setIsPaymentOpen(false)
                    }
                  }}
                >
                  <button
                    className="payment-trigger"
                    type="button"
                    aria-labelledby="payment-method-label"
                    aria-expanded={isPaymentOpen}
                    onClick={() => setIsPaymentOpen((open) => !open)}
                  >
                    <span className={`card-mark ${selectedPayment.markClass}`} aria-hidden="true"></span>
                    <span className="payment-trigger-text">
                      {selectedPayment.name} ({selectedPayment.detail})
                    </span>
                    <span className="select-chevron" aria-hidden="true">⌄</span>
                  </button>

                  {isPaymentOpen && (
                    <div className="payment-menu" role="listbox" aria-label="Phương thức thanh toán">
                      {paymentMethods.map((method) => (
                        <button
                          key={method.id}
                          className={`payment-menu-item ${selectedPaymentId === method.id ? 'is-selected' : ''}`}
                          type="button"
                          role="option"
                          aria-selected={selectedPaymentId === method.id}
                          onClick={() => {
                            setSelectedPaymentId(method.id)
                            setIsPaymentOpen(false)
                          }}
                        >
                          <span className={`card-mark ${method.markClass}`} aria-hidden="true"></span>
                          <span>
                            <strong>{method.name}</strong>
                            <small>{method.detail}</small>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button className="primary-action" type="button" onClick={confirmRent}>Xác nhận thuê</button>
              </article>
            </div>
          </section>
        )}

        {screen === 'success' && booking && (
          <section className="success-screen screen-panel" aria-labelledby="success-title">
            <header className="screen-header">
              <h1 id="success-title">Thuê thành công</h1>
            </header>

            <article className="success-card glass-panel">
              <div className="success-icon" aria-hidden="true">✓</div>
              <h2>Bạn đã thuê {booking.pc.name} thành công!</h2>

              <div className="booking-time"><span>Thời gian bắt đầu</span><strong>{booking.startTime}</strong></div>
              <div className="booking-time"><span>Thời gian kết thúc</span><strong>{booking.endTime}</strong></div>
              <div className="booking-time"><span>Thanh toán</span><strong>{booking.paymentMethod}</strong></div>

              <span className="remain-label">Thời gian còn lại</span>
              <div className="countdown">
                <strong>{String(displayHours).padStart(2, '0')}</strong>
                <span>:</span>
                <strong>{String(displayMinutes).padStart(2, '0')}</strong>
                <span>:</span>
                <strong>{String(displaySeconds).padStart(2, '0')}</strong>
              </div>
              <div className="countdown-labels"><span>giờ</span><span>phút</span><span>giây</span></div>

              <div className="success-actions">
                <button className="ghost-action" type="button" onClick={goBack}>Quay lại danh sách</button>
                <button className="primary-action" type="button">Kết nối ngay</button>
              </div>
            </article>
          </section>
        )}
      </div>
    </main>
  )
}

export default App



