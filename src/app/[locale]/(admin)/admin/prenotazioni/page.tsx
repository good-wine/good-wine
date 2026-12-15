import type { Metadata } from 'next'
import { AdminBookingActions } from '@/components/dashboard/admin-booking-actions'
import { formatPrice } from '@/config/catalog'
import { requireAdmin } from '@/lib/auth/guards'
import { getDb } from '@/lib/db/client'
import { listAdminBookings } from '@/lib/services/booking-service'
import { getTranslations } from '@/i18n/getTranslations'
import { resolveLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'admin' })
  return { title: t('meta-bookings'), robots: { index: false, follow: false } }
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

export default async function AdminBookingsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const t = await getTranslations({ locale, namespace: 'admin' })
  const tDashboard = await getTranslations({ locale, namespace: 'dashboard' })
  await requireAdmin(locale)
  const { rows, total } = await listAdminBookings(getDb(), { limit: 100 })

  const statusLabel = (status: string) =>
    statusKeys[status] ? tDashboard(statusKeys[status]) : status
  const paymentLabel = (status: string) =>
    paymentKeys[status] ? tDashboard(paymentKeys[status]) : status

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-primary">{t('eyebrow')}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
          {t('bookings-title')}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {total === 1
            ? t('bookings-count-one', { count: total })
            : t('bookings-count-many', { count: total })}
        </p>
      </header>
      {rows.length ? (
        <ul className="space-y-4">
          {rows.map((booking) => (
            <li className="rounded-xl border border-border bg-background p-5" key={booking.id}>
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold">{booking.reference}</h2>
                  <p className="mt-1 text-sm">
                    {booking.customerName} · {booking.customerEmail}
                  </p>
                  {booking.companyName && (
                    <p className="text-sm text-muted-foreground">{booking.companyName}</p>
                  )}
                </div>
                <div className="text-sm text-muted-foreground sm:text-right">
                  <p>
                    {t('booking-status-payment', {
                      status: statusLabel(booking.status),
                      payment: paymentLabel(booking.paymentStatus),
                    })}
                  </p>
                  <p className="mt-1">
                    {t('booking-total', { amount: formatPrice(booking.totalCents, locale) })}
                  </p>
                  <p>
                    {t('booking-due', { amount: formatPrice(booking.paymentDueCents, locale) })}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                {booking.itemCount === 1
                  ? t('booking-services-one', { count: booking.itemCount })
                  : t('booking-services-many', { count: booking.itemCount })}
              </p>
              <div className="mt-4 border-t border-border pt-4">
                <AdminBookingActions
                  id={booking.id}
                  status={booking.status}
                  paymentStatus={booking.paymentStatus}
                  paymentDueCents={booking.paymentDueCents}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-border bg-background p-6 text-muted-foreground">
          {t('bookings-empty')}
        </p>
      )}
    </div>
  )
}
