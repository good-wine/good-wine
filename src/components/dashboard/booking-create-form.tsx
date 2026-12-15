'use client'

import { useMemo, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { LoaderCircle } from 'lucide-react'
import type { Service } from '@/config/catalog'
import { cn } from '@/lib/cn'
import { formControlClass, primaryFormActionClass } from '@/components/forms/form-styles'
import { site } from '@/config/site'
import { useT } from '@/i18n/TProvider'
import { localizedPath } from '@/i18n/routing'
import { isProductionSite } from '@/lib/runtime'

type SlotOption = { id: string; label: string; durationMinutes: number }
type ServiceOption = Service & { priceLabel: string }
type Result = {
  bookingId?: string
  reference?: string
  redirectUrl?: string
  paymentError?: string
  error?: { message?: string }
}

export function BookingCreateForm({
  services,
  slots,
}: {
  services: ServiceOption[]
  slots: SlotOption[]
}) {
  const { locale, t } = useT()
  const production = isProductionSite()
  const [serviceSlug, setServiceSlug] = useState(services[0]?.slug ?? '')
  const [selectedSlotId, setSelectedSlotId] = useState('')
  const [message, setMessage] = useState('')
  const [createdReference, setCreatedReference] = useState('')
  const [createdBookingId, setCreatedBookingId] = useState('')
  const [pending, setPending] = useState(false)
  const selected = useMemo(
    () => services.find((service) => service.slug === serviceSlug),
    [serviceSlug, services],
  )
  const availableSlots =
    selected?.kind === 'appointment'
      ? slots.filter((slot) => slot.durationMinutes >= (selected.durationMinutes ?? 30))
      : []

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected) return
    const formData = new FormData(event.currentTarget)
    const quantity = selected.kind === 'appointment' ? 1 : Number(formData.get('quantity'))
    const slotId =
      selected.kind === 'appointment' ? String(formData.get('slotId') ?? '') : undefined
    setPending(true)
    setMessage('')

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{ serviceSlug: selected.slug, quantity, ...(slotId ? { slotId } : {}) }],
          customerNote: formData.get('customerNote'),
        }),
      })
      const result = (await response.json()) as Result
      if (!response.ok) {
        throw new Error(result.error?.message ?? t('portal', 'booking-failed'))
      }
      if (result.redirectUrl) {
        window.location.assign(result.redirectUrl)
        return
      }
      if (!result.bookingId || !result.reference) {
        throw new Error(t('portal', 'booking-no-reference'))
      }
      setCreatedBookingId(result.bookingId)
      setCreatedReference(result.reference)
      setMessage(result.paymentError ?? t('portal', 'booking-sent'))
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t('portal', 'booking-failed'))
    } finally {
      setPending(false)
    }
  }

  if (createdBookingId) {
    return (
      <div className="space-y-4 rounded-xl border border-primary/30 bg-primary/5 p-5" role="status">
        <h2 className="font-display text-xl font-bold">{t('portal', 'booking-success-title')}</h2>
        <p className="text-sm">
          {t('portal', 'booking-reference')} <strong>{createdReference}</strong>
        </p>
        {message && <p className="text-sm text-muted-foreground">{message}</p>}
        <Link
          href={localizedPath(locale, '/dashboard/prenotazioni')}
          className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground hover:opacity-90"
        >
          {t('portal', 'booking-go')}
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block space-y-1.5 text-sm font-medium">
        {t('portal', 'booking-service')}
        <select
          className={formControlClass}
          name="serviceSlug"
          value={serviceSlug}
          onChange={(event) => {
            setServiceSlug(event.target.value)
            setSelectedSlotId('')
          }}
          required
        >
          {services.map((service) => (
            <option key={service.slug} value={service.slug}>
              {service.name} — {service.priceLabel}
            </option>
          ))}
        </select>
      </label>

      {selected && (
        <div className="rounded-lg bg-muted/50 p-4 text-sm">
          <p className="font-semibold">{selected.name}</p>
          <p className="mt-1 text-muted-foreground">{selected.shortDescription}</p>
          <p className="mt-2 text-muted-foreground">
            {selected.kind === 'appointment'
              ? t('portal', 'booking-duration', { minutes: selected.durationMinutes ?? 30 })
              : t('portal', 'booking-unit-price', { price: selected.priceLabel })}
          </p>
        </div>
      )}

      {selected?.kind === 'appointment' ? (
        <div className="space-y-1.5">
          <label htmlFor="booking-slot" className="block text-sm font-medium">
            {t('portal', 'booking-slot')}
          </label>
          <select
            id="booking-slot"
            className={formControlClass}
            name="slotId"
            required
            disabled={availableSlots.length === 0}
            aria-describedby={
              availableSlots.length === 0 || !selectedSlotId ? 'booking-slot-help' : undefined
            }
            value={selectedSlotId}
            onChange={(event) => setSelectedSlotId(event.target.value)}
          >
            <option value="" disabled>
              {t('portal', 'booking-slot-select')}
            </option>
            {availableSlots.map((slot) => (
              <option key={slot.id} value={slot.id}>
                {slot.label}
              </option>
            ))}
          </select>
          {availableSlots.length === 0 && (
            <p id="booking-slot-help" className="text-xs text-muted-foreground">
              {t('portal', 'booking-slot-none')}
              <Link
                href={
                  production
                    ? `mailto:${site.email}`
                    : localizedPath(
                        locale,
                        `/contatti?servizio=${encodeURIComponent(selected.slug)}`,
                      )
                }
                className="font-medium text-primary underline underline-offset-4"
              >
                {t('portal', 'booking-slot-contact')}
              </Link>
              .
            </p>
          )}
          {availableSlots.length > 0 && !selectedSlotId && (
            <p id="booking-slot-help" className="text-xs text-muted-foreground">
              {t('portal', 'booking-slot-required')}
            </p>
          )}
        </div>
      ) : (
        <label className="block space-y-1.5 text-sm font-medium">
          {t('portal', 'booking-quantity', {
            unit: selected?.unitLabel ?? t('portal', 'booking-unit'),
          })}
          <input
            className={formControlClass}
            name="quantity"
            type="number"
            min={selected?.minQuantity ?? 1}
            max={selected?.maxQuantity ?? 1}
            step={selected?.quantityStep ?? 1}
            defaultValue={selected?.minQuantity ?? 1}
            required
          />
        </label>
      )}

      <label className="block space-y-1.5 text-sm font-medium">
        {t('portal', 'booking-note')}
        <textarea
          className={cn(formControlClass, 'min-h-24 resize-y')}
          name="customerNote"
          maxLength={2000}
          placeholder={t('portal', 'booking-note-placeholder')}
        />
      </label>

      <p className="text-xs text-muted-foreground">{t('portal', 'booking-disclaimer')}</p>
      <p role="alert" aria-live="polite" className="text-sm text-destructive">
        {message}
      </p>
      <button
        type="submit"
        disabled={
          pending ||
          !selected ||
          (selected.kind === 'appointment' && (availableSlots.length === 0 || !selectedSlotId))
        }
        aria-busy={pending}
        className={primaryFormActionClass}
      >
        {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
        {pending ? t('portal', 'booking-submitting') : t('portal', 'booking-submit')}
      </button>
    </form>
  )
}
