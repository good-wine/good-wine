'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  formControlClass,
  primaryFormActionClass,
  secondaryFormActionClass,
} from '@/components/forms/form-styles'
import { useT } from '@/i18n/TProvider'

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
  const { t } = useT()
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
      if (!response.ok) throw new Error(result.error?.message ?? t('portal', 'payment-not-started'))
      if (!result.redirectUrl) throw new Error(t('portal', 'payment-no-link'))
      window.location.assign(result.redirectUrl)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t('portal', 'payment-not-started'))
      setPending(false)
    }
  }

  async function cancelBooking() {
    if (!window.confirm(t('portal', 'cancel-confirm'))) return
    setPending(true)
    setMessage('')
    try {
      const response = await fetch(`/api/bookings/${bookingId}`, { method: 'DELETE' })
      const result = (await response.json()) as { error?: { message?: string } }
      if (!response.ok) throw new Error(result.error?.message ?? t('portal', 'cancel-failed'))
      router.refresh()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t('portal', 'cancel-failed'))
      setPending(false)
    }
  }

  async function reschedule() {
    const reschedule = Object.entries(selectedSlots)
      .filter(([, slotId]) => Boolean(slotId))
      .map(([itemId, slotId]) => ({ itemId, slotId }))
    if (reschedule.length === 0) {
      setMessage(t('portal', 'reschedule-select'))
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
      if (!response.ok) throw new Error(result.error?.message ?? t('portal', 'reschedule-failed'))
      setSelectedSlots({})
      router.refresh()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t('portal', 'reschedule-failed'))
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
                {t('portal', 'reschedule-label', { name: item.name })}
                <select
                  className={formControlClass}
                  value={selectedSlots[item.id] ?? ''}
                  onChange={(event) =>
                    setSelectedSlots((current) => ({ ...current, [item.id]: event.target.value }))
                  }
                >
                  <option value="">{t('portal', 'reschedule-keep')}</option>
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
              {pending ? t('portal', 'reschedule-updating') : t('portal', 'reschedule-save')}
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
            {t('portal', 'pay-now')}
          </button>
        )}
        {canCancel && (
          <button
            type="button"
            onClick={cancelBooking}
            disabled={pending}
            className={secondaryFormActionClass}
          >
            {t('portal', 'cancel-booking')}
          </button>
        )}
        <span className="text-sm text-destructive" role="status" aria-live="polite">
          {message}
        </span>
      </div>
    </div>
  )
}
