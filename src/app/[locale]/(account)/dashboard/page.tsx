import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CalendarDays,
  CalendarX2,
  KeyRound,
  MailCheck,
  MessageCircle,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { EmptyState } from '@/components/ui/empty-state'
import { requireUser } from '@/lib/auth/guards'
import { getDb } from '@/lib/db/client'
import { canBook } from '@/lib/auth/session'
import { listBookingsForUser } from '@/lib/services/booking-service'
import { countUnreadForUser } from '@/lib/services/chat-service'
import { PasswordChangeForm, ProfileForm } from '@/components/dashboard/profile-form'
import { MfaSettings } from '@/components/dashboard/mfa-settings'
import { VerificationResend } from '@/components/dashboard/verification-resend'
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
  return { title: t('meta-title'), robots: { index: false, follow: false } }
}

const staggerClasses = [
  'fade-in-up',
  'fade-in-up-delay-1',
  'fade-in-up-delay-2',
  'fade-in-up-delay-3',
] as const

function isUpcoming(date: Date) {
  return date.getTime() >= Date.now()
}

export default async function CustomerDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const t = await getTranslations({ locale, namespace: 'dashboard' })
  const user = await requireUser(locale, '/dashboard')
  const bookings = await listBookingsForUser(getDb(), user, { limit: 100 })
  const unreadMessages = await countUnreadForUser(getDb(), user.id)
  const upcoming = bookings
    .flatMap((booking) =>
      booking.items
        .filter((item) => item.scheduledStart && booking.status !== 'cancelled')
        .map((item) => ({ booking, item })),
    )
    .filter(({ item }) => isUpcoming(item.scheduledStart!))
    .sort((a, b) => a.item.scheduledStart!.getTime() - b.item.scheduledStart!.getTime())
    .slice(0, 3)
  const permission = canBook(user, locale)
  const dayMonth = (date: Date) => ({
    day: new Intl.DateTimeFormat(intlLocale(locale), {
      day: '2-digit',
      timeZone: 'Europe/Rome',
    }).format(date),
    month: new Intl.DateTimeFormat(intlLocale(locale), {
      month: 'short',
      timeZone: 'Europe/Rome',
    }).format(date),
    time: new Intl.DateTimeFormat(intlLocale(locale), {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Rome',
    }).format(date),
  })

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-semibold text-primary">{t('eyebrow')}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{t('title')}</h1>
        <p className="mt-2 text-muted-foreground">{t('desc')}</p>
      </header>

      {!user.emailVerifiedAt && (
        <section
          className="flex flex-col gap-4 rounded-xl border border-[var(--color-amber-500)]/40 bg-[var(--color-amber-500)]/10 p-4 sm:flex-row sm:items-center sm:justify-between"
          aria-labelledby="verify-title"
        >
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--color-amber-500)]/15 text-[var(--color-amber-500)] dark:text-[var(--color-amber-500)]">
              <MailCheck className="size-4" aria-hidden />
            </span>
            <div>
              <h2 id="verify-title" className="text-sm font-semibold sm:text-base">
                {t('verify-title')}
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">{t('verify-desc')}</p>
            </div>
          </div>
          <VerificationResend />
        </section>
      )}
      {user.company?.status === 'pending' && (
        <p className="flex items-start gap-3 rounded-xl border border-[var(--color-amber-500)]/40 bg-[var(--color-amber-500)]/10 p-4 text-sm">
          <Building2
            className="mt-0.5 size-4 shrink-0 text-[var(--color-amber-500)] dark:text-[var(--color-amber-500)]"
            aria-hidden
          />
          {t('company-pending')}
        </p>
      )}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4" aria-label={t('summary-aria')}>
        <Link
          href={localizedPath(locale, '/dashboard/prenotazioni')}
          className="group rounded-xl border border-border bg-background p-5 fade-in-up-delay-1 transition-colors hover:border-primary/30 hover:bg-card"
        >
          <span className="flex items-center justify-between gap-3">
            <span className="text-sm text-muted-foreground">{t('stat-bookings')}</span>
            <CalendarDays className="size-4 text-primary" aria-hidden />
          </span>
          <span className="mt-2 block text-3xl font-bold tabular-nums">{bookings.length}</span>
        </Link>
        <Link
          href={localizedPath(locale, '/dashboard/prenotazioni')}
          className="group rounded-xl border border-border bg-background p-5 fade-in-up-delay-2 transition-colors hover:border-primary/30 hover:bg-card"
        >
          <span className="flex items-center justify-between gap-3">
            <span className="text-sm text-muted-foreground">{t('stat-upcoming')}</span>
            <CalendarClock className="size-4 text-primary" aria-hidden />
          </span>
          <span className="mt-2 block text-3xl font-bold tabular-nums">{upcoming.length}</span>
        </Link>
        <Link
          href={localizedPath(locale, '/dashboard/chat')}
          className="group rounded-xl border border-border bg-background p-5 fade-in-up-delay-3 transition-colors hover:border-primary/30 hover:bg-card"
        >
          <span className="flex items-center justify-between gap-3">
            <span className="text-sm text-muted-foreground">
              {unreadMessages > 0 ? t('stat-messages-unread') : t('stat-messages')}
            </span>
            <MessageCircle className="size-4 text-primary" aria-hidden />
          </span>
          <span className="mt-2 block text-3xl font-bold tabular-nums">{unreadMessages}</span>
        </Link>
        <div className="rounded-xl border border-border bg-background p-5">
          <span className="flex items-center justify-between gap-3">
            <span className="text-sm text-muted-foreground">{t('stat-account')}</span>
            {user.company ? (
              <Building2 className="size-4 text-primary" aria-hidden />
            ) : (
              <UserRound className="size-4 text-primary" aria-hidden />
            )}
          </span>
          <span className="mt-2 block truncate font-semibold">
            {user.company?.name ?? t('stat-private')}
          </span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {user.company ? t('stat-business-profile') : t('stat-personal-profile')}
          </span>
        </div>
      </section>

      <section
        className="rounded-xl border border-border bg-background p-5 sm:p-6"
        aria-labelledby="upcoming-title"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="upcoming-title" className="font-display text-xl font-bold">
              {t('upcoming-title')}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{t('upcoming-desc')}</p>
          </div>
          <Link
            href={localizedPath(locale, '/dashboard/prenotazioni')}
            className="inline-flex min-h-8 items-center gap-1 text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            {t('all-bookings')}
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>

        {upcoming.length ? (
          <ul className="mt-5 grid gap-3 md:grid-cols-3">
            {upcoming.map(({ booking, item }, idx) => {
              const when = dayMonth(item.scheduledStart!)
              return (
                <li
                  key={item.id}
                  className={`flex items-start gap-3 rounded-lg border border-border/70 bg-muted/20 p-3 ${staggerClasses[idx] ?? 'fade-in-up-delay-3'}`}
                >
                  <div className="flex w-12 shrink-0 flex-col items-center rounded-md bg-primary/10 py-2 text-primary">
                    <span className="text-lg leading-none font-bold tabular-nums">{when.day}</span>
                    <span className="mt-1 text-[10px] font-semibold tracking-wide uppercase">
                      {when.month}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{item.serviceName}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {when.time} · {booking.reference}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <EmptyState
            icon={<CalendarX2 className="size-6 text-muted-foreground" aria-hidden />}
            title={t('upcoming-empty-title')}
            description={t('upcoming-empty-desc')}
            action={
              permission.allowed
                ? {
                    label: t('book-service'),
                    href: localizedPath(locale, '/dashboard/nuova-prenotazione'),
                  }
                : !isProductionSite()
                  ? {
                      label: t('discover-services'),
                      href: localizedPath(locale, '/servizi'),
                    }
                  : undefined
            }
          />
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <section
          className="rounded-xl border border-border bg-background p-5 sm:p-6"
          aria-labelledby="profile-title"
        >
          <h2 id="profile-title" className="font-display text-xl font-bold">
            {t('profile-title')}
          </h2>
          <p className="mt-1 text-sm break-all text-muted-foreground">{user.email}</p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium">
            {user.emailVerifiedAt ? (
              <>
                <ShieldCheck
                  className="size-3.5 text-emerald-600 dark:text-[var(--color-emerald-500)]"
                  aria-hidden
                />
                {t('email-verified')}
              </>
            ) : (
              <>
                <MailCheck
                  className="size-3.5 text-[var(--color-amber-500)] dark:text-[var(--color-amber-500)]"
                  aria-hidden
                />
                {t('email-unverified')}
              </>
            )}
          </p>
          <div className="mt-5">
            <ProfileForm name={user.name} />
          </div>
        </section>

        <section
          className="rounded-xl border border-border bg-background p-5 sm:p-6"
          aria-labelledby="security-title"
        >
          <h2
            id="security-title"
            className="flex items-center gap-2 font-display text-xl font-bold"
          >
            <KeyRound className="size-5 text-primary" aria-hidden />
            {t('security-title')}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{t('security-desc')}</p>
          <div className="mt-5">
            <PasswordChangeForm />
          </div>
          {user.role === 'admin' && (
            <div className="mt-5">
              <MfaSettings user={user} />
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
