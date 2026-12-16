import type { Metadata } from 'next'
import Link from 'next/link'
import { BookingCreateForm } from '@/components/dashboard/booking-create-form'
import { requireUser } from '@/lib/auth/guards'
import { canBook } from '@/lib/auth/session'
import { getDb } from '@/lib/db/client'
import { getServices, formatPrice, priceFor } from '@/config/catalog'
import { listOpenSlots } from '@/lib/services/availability-service'
import { getTranslations } from '@/i18n/getTranslations'
import { intlLocale, localizedPath, resolveLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'dashboard' })
  return { title: t('new-booking-meta'), robots: { index: false, follow: false } }
}

export default async function NewBookingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const t = await getTranslations({ locale, namespace: 'dashboard' })
  const user = await requireUser(locale, '/dashboard/nuova-prenotazione')
  const permission = canBook(user, locale)
  const db = getDb()
  const availableSlots = await listOpenSlots(db, { minDurationMinutes: 15 })
  const accountType = user.company?.status === 'approved' ? 'b2b' : 'b2c'
  const options = getServices(locale).map((service) => ({
    ...service,
    priceLabel: formatPrice(priceFor(service, accountType), locale),
  }))

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-sm font-semibold text-primary">{t('eyebrow')}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
          {t('new-booking-title')}
        </h1>
        <p className="mt-2 text-muted-foreground">{t('new-booking-desc')}</p>
      </header>
      {!permission.allowed ? (
        <section className="rounded-xl border border-[var(--color-amber-500)]/40 bg-[var(--color-amber-500)]/10 p-5">
          <h2 className="font-semibold">{t('booking-unavailable-title')}</h2>
          <p className="mt-2 text-sm">{permission.reason}</p>
          {!user.emailVerifiedAt && (
            <p className="mt-2 text-sm">
              {t('booking-unavailable-verify-prefix')}
              <Link
                className="font-semibold underline underline-offset-4"
                href={localizedPath(locale, '/dashboard')}
              >
                {t('booking-unavailable-verify-link')}
              </Link>
              .
            </p>
          )}
        </section>
      ) : (
        <section className="rounded-xl border border-border bg-background p-5 sm:p-7">
          <BookingCreateForm
            services={options}
            slots={availableSlots.map((slot) => ({
              id: slot.id,
              durationMinutes: Math.floor(
                (slot.endsAt.getTime() - slot.startsAt.getTime()) / 60_000,
              ),
              label: new Intl.DateTimeFormat(intlLocale(locale), {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                timeZone: 'Europe/Rome',
              }).format(slot.startsAt),
            }))}
          />
        </section>
      )}
    </div>
  )
}
