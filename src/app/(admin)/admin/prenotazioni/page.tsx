import type { Metadata } from 'next'
import { AdminBookingActions } from '@/components/dashboard/admin-booking-actions'
import { formatPrice } from '@/config/catalog'
import { requireAdmin } from '@/lib/auth/guards'
import { getDb } from '@/lib/db/client'
import { listAdminBookings } from '@/lib/services/booking-service'

export const metadata: Metadata = {
  title: 'Gestione prenotazioni',
  robots: { index: false, follow: false },
}

export default async function AdminBookingsPage() {
  await requireAdmin()
  const { rows, total } = await listAdminBookings(getDb(), { limit: 100 })

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-primary">Amministrazione</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Prenotazioni</h1>
        <p className="mt-2 text-muted-foreground">{total} prenotazioni registrate</p>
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
                    {booking.status} · pagamento {booking.paymentStatus}
                  </p>
                  <p className="mt-1">Totale {formatPrice(booking.totalCents)}</p>
                  <p>Da pagare online {formatPrice(booking.paymentDueCents)}</p>
                </div>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                {booking.itemCount} {booking.itemCount === 1 ? 'servizio' : 'servizi'}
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
          Nessuna prenotazione ancora.
        </p>
      )}
    </div>
  )
}
