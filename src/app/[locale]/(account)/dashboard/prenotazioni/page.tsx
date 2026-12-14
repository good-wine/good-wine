import type { Metadata } from 'next'
import { requireUser } from '@/lib/auth/guards'
import Link from 'next/link'
import { BookingActions } from '@/components/dashboard/booking-actions'
import { getDb } from '@/lib/db/client'
import { listBookingsForUser } from '@/lib/services/booking-service'
import { formatPrice } from '@/config/catalog'
import { getService } from '@/config/catalog'
import { listOpenSlots } from '@/lib/services/availability-service'

export const metadata: Metadata = {
  title: 'Le tue prenotazioni',
  robots: { index: false, follow: false },
}

const labels: Record<string, string> = {
  pending: 'In attesa',
  confirmed: 'Confermata',
  cancelled: 'Annullata',
  completed: 'Completata',
  not_required: 'Non richiesto',
  paid: 'Pagato',
  failed: 'Non riuscito',
  refund_pending: 'Rimborso in verifica',
  refunded: 'Rimborsato',
}

const statusStyles: Record<string, string> = {
  pending: 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300',
  confirmed: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
  cancelled: 'border-border bg-muted/40 text-muted-foreground',
  completed: 'border-primary/20 bg-primary/5 text-primary',
}

function formattedDate(date: Date) {
  return new Intl.DateTimeFormat('it-IT', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/Rome',
  }).format(date)
}

export default async function CustomerBookingsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const user = await requireUser('/dashboard/prenotazioni')
  const db = getDb()
  const bookings = await listBookingsForUser(db, user)
  const availableSlots = (await listOpenSlots(db, { minDurationMinutes: 15 })).map((slot) => ({
    id: slot.id,
    durationMinutes: Math.floor((slot.endsAt.getTime() - slot.startsAt.getTime()) / 60_000),
    label: new Intl.DateTimeFormat('it-IT', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Rome',
    }).format(slot.startsAt),
  }))

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-primary">Area personale</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            Le tue prenotazioni
          </h1>
          <p className="mt-2 text-muted-foreground">Consulta stati, dettagli e pagamenti.</p>
        </div>
        <Link
          href="/dashboard/nuova-prenotazione"
          className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground hover:opacity-90"
        >
          Nuova prenotazione
        </Link>
      </header>

      {bookings.length === 0 ? (
        <section className="rounded-xl border border-border bg-background p-8 text-center">
          <h2 className="font-display text-xl font-bold">Nessuna prenotazione</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Quando prenoterai un servizio, lo troverai qui.
          </p>
          <Link
            className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-border px-4 font-semibold hover:bg-muted"
            href="/servizi"
          >
            Esplora i servizi
          </Link>
        </section>
      ) : (
        <ul className="space-y-4">
          {bookings.map((booking) => (
            <li
              className="rounded-xl border border-border bg-background p-5 sm:p-6"
              key={booking.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground">Riferimento {booking.reference}</p>
                  <h2 className="mt-1 font-display text-xl font-bold">
                    {booking.items.map((item) => item.serviceName).join(', ')}
                  </h2>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-sm font-medium ${
                    statusStyles[booking.status] ??
                    'border-border bg-muted/40 text-muted-foreground'
                  }`}
                  aria-label={`Stato prenotazione: ${labels[booking.status] ?? booking.status}`}
                >
                  {labels[booking.status] ?? booking.status}
                </span>
              </div>
              <div className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-3">
                <p>Creata il {formattedDate(booking.createdAt)}</p>
                <p>Totale: {formatPrice(booking.totalCents)}</p>
                <p>Pagamento: {labels[booking.paymentStatus] ?? booking.paymentStatus}</p>
              </div>
              {booking.items.some((item) => item.scheduledStart) && (
                <ul className="mt-3 space-y-1 text-sm">
                  {booking.items
                    .filter((item) => item.scheduledStart)
                    .map((item) => (
                      <li key={item.id}>
                        {item.serviceName}: {formattedDate(item.scheduledStart!)}
                      </li>
                    ))}
                </ul>
              )}
              {booking.customerNote && (
                <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">
                  Nota: {booking.customerNote}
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
                    durationMinutes: getService(item.serviceSlug, locale as 'it' | 'en')?.durationMinutes ?? 30,
                  }))}
                  slots={availableSlots}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
