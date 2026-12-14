import type { Metadata } from 'next'
import { AdminCompanyActions } from '@/components/dashboard/admin-company-actions'
import { requireAdmin } from '@/lib/auth/guards'
import { getDb } from '@/lib/db/client'
import { listCompaniesForAdmin } from '@/lib/services/company-service'

export const metadata: Metadata = {
  title: 'Gestione aziende',
  robots: { index: false, follow: false },
}

export default async function AdminCompaniesPage() {
  await requireAdmin()
  const companies = await listCompaniesForAdmin(getDb(), 'pending')

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-primary">Amministrazione</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
          Aziende da verificare
        </h1>
        <p className="mt-2 text-muted-foreground">
          Verifica i dati prima di attivare le condizioni aziendali.
        </p>
      </header>
      {companies.length ? (
        <ul className="space-y-4">
          {companies.map((company) => (
            <li
              className="grid gap-5 rounded-xl border border-border bg-background p-5 lg:grid-cols-[1fr_0.8fr]"
              key={company.id}
            >
              <div>
                <h2 className="font-display text-xl font-bold">{company.name}</h2>
                <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-muted-foreground">Partita IVA</dt>
                    <dd>{company.vatNumber}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Email fatturazione</dt>
                    <dd>{company.billingEmail}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Account collegati</dt>
                    <dd>{company.memberCount}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Richiesta del</dt>
                    <dd>
                      {new Intl.DateTimeFormat('it-IT', { dateStyle: 'medium' }).format(
                        company.createdAt,
                      )}
                    </dd>
                  </div>
                </dl>
              </div>
              <AdminCompanyActions id={company.id} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-border bg-background p-6 text-muted-foreground">
          Non ci sono richieste aziendali in attesa.
        </p>
      )}
    </div>
  )
}
