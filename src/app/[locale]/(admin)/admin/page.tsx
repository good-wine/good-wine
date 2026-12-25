import type { Metadata } from 'next'
import Link from 'next/link'
import { formatPrice } from '@/config/catalog'
import { requireAdmin } from '@/lib/auth/guards'
import { getDb } from '@/lib/db/client'
import { getAdminDashboard } from '@/lib/services/admin-service'
import {
  Building2,
  CalendarDays,
  KeyRound,
  Mail,
  MessageCircle,
  ShieldCheck,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { getTranslations } from '@/i18n/getTranslations'
import { localizedPath, resolveLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'admin' })
  return { title: t('meta-dashboard'), robots: { index: false, follow: false } }
}

const staggerClasses = [
  'fade-in-up',
  'fade-in-up-delay-1',
  'fade-in-up-delay-2',
  'fade-in-up-delay-3',
] as const

const metricIcons: Record<string, LucideIcon> = {
  'metric-pending-bookings': CalendarDays,
  'metric-pending-companies': Building2,
  'metric-upcoming-slots': KeyRound,
  'metric-revenue': Mail,
}

const statusKeys: Record<string, string> = {
  pending: 'status-pending',
  confirmed: 'status-confirmed',
  cancelled: 'status-cancelled',
  completed: 'status-completed',
}

function metricHref(key: string, locale: Parameters<typeof localizedPath>[0]) {
  if (key === 'metric-pending-bookings' || key === 'metric-pending-companies') {
    return localizedPath(locale, '/admin/prenotazioni')
  }
  if (key === 'metric-upcoming-slots') return localizedPath(locale, '/admin/prenotazioni')
  return localizedPath(locale, '/admin/utenti')
}

export default async function AdminDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const t = await getTranslations({ locale, namespace: 'admin' })
  const tDashboard = await getTranslations({ locale, namespace: 'dashboard' })
  await requireAdmin(locale)
  const { stats, recentBookings, pendingCompanies, messages } = await getAdminDashboard(getDb())

  const metrics = [
    {
      key: 'metric-pending-bookings',
      label: t('metric-pending-bookings'),
      value: stats.pendingBookings,
    },
    {
      key: 'metric-pending-companies',
      label: t('metric-pending-companies'),
      value: stats.pendingCompanies,
    },
    {
      key: 'metric-upcoming-slots',
      label: t('metric-upcoming-slots'),
      value: stats.upcomingSlots,
    },
    {
      key: 'metric-revenue',
      label: t('metric-revenue'),
      value: formatPrice(stats.revenueCents, locale),
    },
  ]

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-semibold text-primary">{t('eyebrow')}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
          {t('dashboard-title')}
        </h1>
        <p className="mt-2 text-muted-foreground">{t('dashboard-desc')}</p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label={t('metrics-aria')}>
        {metrics.map((metric, idx) => {
          const Icon = metricIcons[metric.key] ?? Building2
          return (
            <Link
              key={metric.key}
              href={metricHref(metric.key, locale)}
              className={`group rounded-xl border border-border bg-background p-5 ${staggerClasses[idx] ?? 'fade-in-up-delay-3'} transition-colors hover:border-primary/30 hover:bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none`}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground">{metric.label}</p>
                  <span className="mt-2 block text-3xl font-bold tabular-nums">{metric.value}</span>
                </div>
                <Icon
                  className="size-5 text-primary/60 group-hover:text-primary transition-colors"
                  aria-hidden
                />
              </div>
            </Link>
          )
        })}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-background p-5 sm:p-6 fade-in-up-delay-1">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <CalendarDays className="size-5 text-primary" aria-hidden />
              {t('recent-bookings')}
            </h2>
            <Link
              className="inline-flex min-h-8 items-center gap-1 text-sm font-semibold text-primary underline-offset-4 hover:underline"
              href={localizedPath(locale, '/admin/prenotazioni')}
            >
              {t('view-all')}
            </Link>
          </div>
          {recentBookings.length ? (
            <ul className="mt-4 divide-y divide-border">
              {recentBookings.map((booking) => {
                const status = statusKeys[booking.status]
                return (
                  <li className="py-3 first:pt-0 last:pb-0" key={booking.id}>
                    <p className="font-semibold">{booking.reference}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {booking.customerName} · {status ? tDashboard(status) : booking.status} ·{' '}
                      {formatPrice(booking.totalCents, locale)}
                    </p>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">{t('no-bookings')}</p>
          )}
        </section>
        <section className="rounded-xl border border-border bg-background p-5 sm:p-6 fade-in-up-delay-2">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                <ShieldCheck className="size-5 text-primary" aria-hidden />
                {t('followup-title')}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{t('followup-desc')}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                href={localizedPath(locale, '/admin/chat')}
              >
                <MessageCircle className="size-4" aria-hidden />
                {t('open-messages')}
              </Link>
              <Link
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 font-medium text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                href={localizedPath(locale, '/admin/utenti')}
              >
                <Users className="size-4" aria-hidden />
                {t('manage-accounts')}
              </Link>
            </div>
          </div>
          <div className="mt-5 space-y-4">
            <div>
              <h3 className="font-semibold">{t('pending-companies-title')}</h3>
              {pendingCompanies.length ? (
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                  {pendingCompanies.map((company) => (
                    <li key={company.id}>{company.name}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-muted-foreground">{t('no-pending-companies')}</p>
              )}
            </div>
            <div>
              <h3 className="font-semibold">{t('new-messages-title')}</h3>
              {messages.length ? (
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                  {messages.map((message) => (
                    <li key={message.id}>
                      {message.name}: {message.subject}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-muted-foreground">{t('no-new-messages')}</p>
              )}
            </div>
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-border bg-background p-5 sm:p-6 fade-in-up-delay-3">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold mb-4">
          <KeyRound className="size-5 text-primary" aria-hidden />
          {t('quick-access')}
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <Link
            href={localizedPath(locale, '/admin/aziende')}
            className="flex flex-col items-center gap-2 rounded-xl border border-border bg-background px-4 py-4 text-center transition-colors hover:border-primary/30 hover:bg-card"
          >
            <Building2 className="size-6 text-primary" aria-hidden />
            <span className="text-sm font-medium">{t('quick-companies')}</span>
          </Link>
          <Link
            href={localizedPath(locale, '/admin/prenotazioni')}
            className="flex flex-col items-center gap-2 rounded-xl border border-border bg-background px-4 py-4 text-center transition-colors hover:border-primary/30 hover:bg-card"
          >
            <CalendarDays className="size-6 text-primary" aria-hidden />
            <span className="text-sm font-medium">{t('bookings-title')}</span>
          </Link>
          <Link
            href={localizedPath(locale, '/admin/utenti')}
            className="flex flex-col items-center gap-2 rounded-xl border border-border bg-background px-4 py-4 text-center transition-colors hover:border-primary/30 hover:bg-card"
          >
            <Users className="size-6 text-primary" aria-hidden />
            <span className="text-sm font-medium">{t('users-title')}</span>
          </Link>
        </div>
      </section>
    </div>
  )
}
