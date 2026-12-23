import type { Metadata } from 'next'
import { requireUser } from '@/lib/auth/guards'
import Link from 'next/link'
import { BookingActions } from '@/components/dashboard/booking-actions'
import { getDb } from '@/lib/db/client'
import { listBookingsForUser } from '@/lib/services/booking-service'
import { formatPrice, getService } from '@/config/catalog'
import { listOpenSlots } from '@/lib/services/availability-service'
import { getTranslations } from '@/i18n/getTranslations'
import { intlLocale, localizedPath, resolveLocale } from '@/i18n/routing'
import { isProductionSite } from '@/lib/runtime'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'dashboard' })
  return { title: t('bookings-meta'), robots: { index: false, follow: false } }
}

const statusStyles: Record<string, string> = {
  pending:
    'border-[var(--color-amber-500)]/30 bg-[var(--color-amber-500)]/10 text-[var(--color-amber-500)] dark:text-[var(--color-amber-500)]',
  confirmed:
    'border-emerald-500/30 bg-[var(--color-emerald-500)]/10 text-emerald-800 dark:text-emerald-300',
  cancelled: 'border-border bg-muted/40 text-muted-foreground',
  completed: 'border-primary/20 bg-primary/5 text-primary',
}

const statusKeys: Record<string, string> = {
  pending: 'status-pending',
  confirmed: 'status-confirmed',
  cancelled: 'status-cancelled',
  completed: 'status-completed',
}

const paymentKeys: Record<string, string> = {
  not_required: 'payment-not-required',
  paid: 'payment-paid',
  failed: 'payment-failed',
  refund_pending: 'payment-refund-pending',
  refunded: 'payment-refunded',
}

export default async function CustomerBookingsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const t = await getTranslations({ locale, namespace: 'dashboard' })
  const user = await requireUser(locale, '/dashboard/prenotazioni')
  const db = getDb()
  const bookings = await listBookingsForUser(db, user)
  const availableSlots = (await listOpenSlots(db, { minDurationMinutes: 15 })).map((slot) => ({
    id: slot.id,
    durationMinutes: Math.floor((slot.endsAt.getTime() - slot.startsAt.getTime()) / 60_000),
    label: new Intl.DateTimeFormat(intlLocale(locale), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Rome',
    }).format(slot.startsAt),
  }))

  const formattedDate = (date: Date) =>
    new Intl.DateTimeFormat(intlLocale(locale), {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Europe/Rome',
    }).format(date)

  const statusLabel = (status: string) => (statusKeys[status] ? t(statusKeys[status]) : status)
  const paymentLabel = (status: string) => (paymentKeys[status] ? t(paymentKeys[status]) : status)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-primary">{t('eyebrow')}</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            {t('bookings-title')}
          </h1>
          <p className="mt-2 text-muted-foreground">{t('bookings-desc')}</p>
        </div>
        <Link
          href={localizedPath(locale, '/dashboard/nuova-prenotazione')}
          className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground hover:opacity-90"
        >
          {t('new-booking-cta')}
        </Link>
      </header>

      {bookings.length === 0 ? (
        <section className="rounded-xl border border-border bg-background p-8 text-center">
          <h2 className="font-display text-xl font-bold">{t('bookings-empty-title')}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t('bookings-empty-desc')}</p>
          {!isProductionSite() && (
            <Link
              className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-border px-4 font-semibold hover:bg-muted"
              href={localizedPath(locale, '/servizi')}
            >
              {t('explore-services')}
            </Link>
          )}
        </section>
      ) : (
        <ul className="space-y-4">
          {bookings.map((booking) => {
            const bookingStatus = statusLabel(booking.status)
            return (
              <li
                className="rounded-xl border border-border bg-background p-5 sm:p-6"
                key={booking.id}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {t('reference', { reference: booking.reference })}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-bold">
                      {booking.items.map((item) => item.serviceName).join(', ')}
                    </h2>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 text-sm font-medium ${
                      statusStyles[booking.status] ??
                      'border-border bg-muted/40 text-muted-foreground'
                    }`}
                    aria-label={t('status-aria', { status: bookingStatus })}
                  >
                    {bookingStatus}
                  </span>
                </div>
                <div className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-3">
                  <p>{t('created-at', { date: formattedDate(booking.createdAt) })}</p>
                  <p>{t('total', { amount: formatPrice(booking.totalCents, locale) })}</p>
                  <p>{t('payment-label', { status: paymentLabel(booking.paymentStatus) })}</p>
                </div>
                {booking.items.some((item) => item.scheduledStart) && (
                  <ul className="mt-3 space-y-1 text-sm">
                    {booking.items
                      .filter((item) => item.scheduledStart)
                      .map((item) => (
                        <li key={item.id}>
                          {t('booking-item', {
                            service: item.serviceName,
                            date: formattedDate(item.scheduledStart!),
                          })}
                        </li>
                      ))}
                  </ul>
                )}
                {booking.customerNote && (
                  <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">
                    {t('note', { note: booking.customerNote })}
                  </p>
                )}
                <div className="mt-4 border-t border-border pt-4">
                  <BookingActions
                    bookingId={booking.id}
                    status={booking.status}
                    paymentStatus={booking.paymentStatus}
                    items={booking.items.map((item) => ({
                      id: item.id,
                      name: item.serviceName,
                      kind: item.kind,
                      scheduledStart: item.scheduledStart?.toISOString() ?? null,
                      durationMinutes: getService(item.serviceSlug, locale)?.durationMinutes ?? 30,
                    }))}
                    slots={availableSlots}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
