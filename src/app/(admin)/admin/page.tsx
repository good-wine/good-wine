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
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'Pannello amministrativo',
  robots: { index: false, follow: false },
}

const metricIcons: Record<string, typeof Building2> = {
  'Prenotazioni in attesa': CalendarDays,
  'Aziende da verificare': Building2,
  'Slot aperti nei prossimi 30 giorni': KeyRound,
  'Incassi registrati': Mail,
}

export default async function AdminDashboardPage() {
  await requireAdmin()
  const { stats, recentBookings, pendingCompanies, messages } = await getAdminDashboard(getDb())

  const metrics = [
    { label: 'Prenotazioni in attesa', value: stats.pendingBookings, icon: CalendarDays },
    { label: 'Aziende da verificare', value: stats.pendingCompanies, icon: Building2 },
    { label: 'Slot aperti nei prossimi 30 giorni', value: stats.upcomingSlots, icon: KeyRound },
    { label: 'Incassi registrati', value: formatPrice(stats.revenueCents), icon: Mail },
  ]

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-semibold text-primary">Amministrazione</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Panoramica</h1>
        <p className="mt-2 text-muted-foreground">
          Tieni sotto controllo prenotazioni, richieste aziendali e messaggi.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Indicatori">
        {metrics.map((metric, idx) => {
          const Icon = metricIcons[metric.label] ?? Building2
          return (
            <Link
              key={metric.label}
              href={getMetricHref(metric.label)}
              className="group rounded-xl border border-border bg-background p-5 fade-in-up transition-colors hover:border-primary/30 hover:bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              style={{ animationDelay: `${idx * 0.08}s` }}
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
              Ultime prenotazioni
            </h2>
            <Link
              className="inline-flex min-h-8 items-center gap-1 text-sm font-semibold text-primary underline-offset-4 hover:underline"
              href="/admin/prenotazioni"
            >
              Tutte
            </Link>
          </div>
          {recentBookings.length ? (
            <ul className="mt-4 divide-y divide-border">
              {recentBookings.map((booking) => (
                <li className="py-3 first:pt-0 last:pb-0" key={booking.id}>
                  <p className="font-semibold">{booking.reference}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {booking.customerName} · {booking.status} · {formatPrice(booking.totalCents)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">Nessuna prenotazione.</p>
          )}
        </section>
        <section className="rounded-xl border border-border bg-background p-5 sm:p-6 fade-in-up-delay-2">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                <ShieldCheck className="size-5 text-primary" aria-hidden />
                Elementi da seguire
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Verifica richieste e comunica con gli utenti registrati.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                href="/admin/chat"
              >
                <MessageCircle className="size-4" aria-hidden />
                Apri i messaggi
              </Link>
              <Link
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 font-medium text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                href="/admin/utenti"
              >
                <Users className="size-4" aria-hidden />
                Gestisci account
              </Link>
            </div>
          </div>
          <div className="mt-5 space-y-4">
            <div>
              <h3 className="font-semibold">Richieste aziendali in attesa</h3>
              {pendingCompanies.length ? (
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                  {pendingCompanies.map((company) => (
                    <li key={company.id}>{company.name}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-muted-foreground">Nessuna richiesta in attesa.</p>
              )}
            </div>
            <div>
              <h3 className="font-semibold">Nuovi messaggi</h3>
              {messages.length ? (
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                  {messages.map((message) => (
                    <li key={message.id}>
                      {message.name}: {message.subject}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-muted-foreground">Nessun nuovo messaggio.</p>
              )}
            </div>
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-border bg-background p-5 sm:p-6 fade-in-up-delay-3">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold mb-4">
          <KeyRound className="size-5 text-primary" aria-hidden />
          Accesso rapido
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <Link
            href="/admin/aziende"
            className="flex flex-col items-center gap-2 rounded-xl border border-border bg-background px-4 py-4 text-center transition-colors hover:border-primary/30 hover:bg-card"
          >
            <Building2 className="size-6 text-primary" aria-hidden />
            <span className="text-sm font-medium">Aziende</span>
          </Link>
          <Link
            href="/admin/prenotazioni"
            className="flex flex-col items-center gap-2 rounded-xl border border-border bg-background px-4 py-4 text-center transition-colors hover:border-primary/30 hover:bg-card"
          >
            <CalendarDays className="size-6 text-primary" aria-hidden />
            <span className="text-sm font-medium">Prenotazioni</span>
          </Link>
          <Link
            href="/admin/utenti"
            className="flex flex-col items-center gap-2 rounded-xl border border-border bg-background px-4 py-4 text-center transition-colors hover:border-primary/30 hover:bg-card"
          >
            <Users className="size-6 text-primary" aria-hidden />
            <span className="text-sm font-medium">Utenti</span>
          </Link>
        </div>
      </section>
    </div>
  )
}

function getMetricHref(label: string) {
  if (label.startsWith('Prenotazioni')) return '/admin/prenotazioni'
  if (label.startsWith('Aziende')) return '/admin/aziende'
  if (label.startsWith('Slot')) return '/admin/prenotazioni'
  return '/admin/utenti'
}
