'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  formControlClass,
  primaryFormActionClass,
  secondaryFormActionClass,
} from '@/components/forms/form-styles'

type Props = {
  bookingId: string
  status: string
  paymentStatus: string
  items: Array<{
    id: string
    name: string
    kind: string
    scheduledStart: string | null
    durationMinutes: number
  }>
  slots: Array<{ id: string; label: string; durationMinutes: number }>
}

export function BookingActions({ bookingId, status, paymentStatus, items, slots }: Props) {
  const router = useRouter()
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string>>({})

  async function requestPayment() {
    setPending(true)
    setMessage('')
    try {
      const response = await fetch(`/api/bookings/${bookingId}/pay`, { method: 'POST' })
      const result = (await response.json()) as {
        redirectUrl?: string
        error?: { message?: string }
      }
      if (!response.ok) throw new Error(result.error?.message ?? 'Pagamento non avviato.')
      if (!result.redirectUrl)
        throw new Error('Il gestore dei pagamenti non ha restituito un link.')
      window.location.assign(result.redirectUrl)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Pagamento non avviato.')
      setPending(false)
    }
  }

  async function cancelBooking() {
    if (!window.confirm('Vuoi annullare questa prenotazione?')) return
    setPending(true)
    setMessage('')
    try {
      const response = await fetch(`/api/bookings/${bookingId}`, { method: 'DELETE' })
      const result = (await response.json()) as { error?: { message?: string } }
      if (!response.ok) throw new Error(result.error?.message ?? 'Annullamento non riuscito.')
      router.refresh()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Annullamento non riuscito.')
      setPending(false)
    }
  }

  async function reschedule() {
    const reschedule = Object.entries(selectedSlots)
      .filter(([, slotId]) => Boolean(slotId))
      .map(([itemId, slotId]) => ({ itemId, slotId }))
    if (reschedule.length === 0) {
      setMessage('Seleziona un nuovo orario.')
      return
    }

    setPending(true)
    setMessage('')
    try {
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reschedule }),
      })
      const result = (await response.json()) as { error?: { message?: string } }
      if (!response.ok) throw new Error(result.error?.message ?? 'Modifica non riuscita.')
      setSelectedSlots({})
      router.refresh()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Modifica non riuscita.')
      setPending(false)
    }
  }

  const canCancel = status === 'pending' || status === 'confirmed'
  const canPay = paymentStatus === 'pending' || paymentStatus === 'failed'
  const canReschedule = status === 'pending' || status === 'confirmed'
  const appointmentItems = canReschedule
    ? items.filter(
        (item) =>
          item.kind === 'appointment' &&
          item.scheduledStart &&
          new Date(item.scheduledStart).getTime() > Date.now(),
      )
    : []

  if (!canCancel && !canPay && appointmentItems.length === 0) return null

  return (
    <div className="space-y-4">
      {appointmentItems.length > 0 && slots.length > 0 && (
        <div className="space-y-3">
          {appointmentItems.map((item) => {
            const options = slots.filter((slot) => slot.durationMinutes >= item.durationMinutes)
            return (
              <label className="block max-w-xl space-y-1.5 text-sm font-medium" key={item.id}>
                Riprogramma {item.name}
                <select
                  className={formControlClass}
                  value={selectedSlots[item.id] ?? ''}
                  onChange={(event) =>
                    setSelectedSlots((current) => ({ ...current, [item.id]: event.target.value }))
                  }
                >
                  <option value="">Mantieni l’orario attuale</option>
                  {options.map((slot) => (
                    <option key={slot.id} value={slot.id}>
                      {slot.label}
                    </option>
                  ))}
                </select>
              </label>
            )
          })}
          {Object.values(selectedSlots).some(Boolean) && (
            <button
              type="button"
              onClick={reschedule}
              disabled={pending}
              className={secondaryFormActionClass}
            >
              {pending ? 'Aggiornamento…' : 'Salva nuovo orario'}
            </button>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {canPay && (
          <button
            type="button"
            onClick={requestPayment}
            disabled={pending}
            className={primaryFormActionClass}
          >
            Paga ora
          </button>
        )}
        {canCancel && (
          <button
            type="button"
            onClick={cancelBooking}
            disabled={pending}
            className={secondaryFormActionClass}
          >
            Annulla
          </button>
        )}
        <span className="text-sm text-destructive" role="status" aria-live="polite">
          {message}
        </span>
      </div>
    </div>
  )
}
