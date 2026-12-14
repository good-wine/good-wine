import type { Metadata } from 'next'
import Link from 'next/link'
import { BookingCreateForm } from '@/components/dashboard/booking-create-form'
import { requireUser } from '@/lib/auth/guards'
import { canBook } from '@/lib/auth/session'
import { getDb } from '@/lib/db/client'
import { getServices, formatPrice, priceFor } from '@/config/catalog'
import { listOpenSlots } from '@/lib/services/availability-service'

export const metadata: Metadata = {
  title: 'Nuova prenotazione',
  robots: { index: false, follow: false },
}

export default async function NewBookingPage({
  searchParams,
}: {
  searchParams: Promise<{ locale: string; servizi?: string }>
}) {
  const user = await requireUser('/dashboard/nuova-prenotazione')
  const permission = canBook(user)
  const db = getDb()
  const { locale } = await searchParams
  const availableSlots = await listOpenSlots(db, { minDurationMinutes: 15 })
  const options = getServices(locale as 'it' | 'en').map((service) => ({
    ...service,
    priceLabel: formatPrice(priceFor(service, user.company?.status === 'approved' ? 'b2b' : 'b2c')),
  }))

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-sm font-semibold text-primary">Area personale</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Prenota un servizio</h1>
        <p className="mt-2 text-muted-foreground">
          Scegli il servizio e, per gli appuntamenti, un orario tra quelli disponibili.
        </p>
      </header>
      {!permission.allowed ? (
        <section className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-5">
          <h2 className="font-semibold">Prenotazione non ancora disponibile</h2>
          <p className="mt-2 text-sm">{permission.reason}</p>
          {!user.emailVerifiedAt && (
            <p className="mt-2 text-sm">
              Puoi richiedere un nuovo messaggio di verifica dalla{' '}
              <Link className="font-semibold underline underline-offset-4" href="/dashboard">
                panoramica personale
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
              label: new Intl.DateTimeFormat('it-IT', {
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
