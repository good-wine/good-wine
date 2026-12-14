import type { Metadata } from 'next'
import { requireAdmin } from '@/lib/auth/guards'
import { getDb } from '@/lib/db/client'
import { listCustomers } from '@/lib/services/admin-service'

export const metadata: Metadata = {
  title: 'Gestione utenti',
  robots: { index: false, follow: false },
}

export default async function AdminUsersPage() {
  await requireAdmin()
  const users = await listCustomers(getDb())

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-primary">Amministrazione</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Utenti</h1>
        <p className="mt-2 text-muted-foreground">{users.length} account recenti</p>
      </header>
      <div className="overflow-x-auto rounded-xl border border-border bg-background">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-semibold">Nome</th>
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Ruolo</th>
              <th className="px-4 py-3 font-semibold">Verifica</th>
              <th className="px-4 py-3 font-semibold">Registrazione</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr className="border-t border-border" key={user.id}>
                <td className="px-4 py-3 font-medium">{user.name}</td>
                <td className="px-4 py-3">{user.email}</td>
                <td className="px-4 py-3">
                  {user.role === 'admin' ? 'Amministratore' : 'Cliente'}
                </td>
                <td className="px-4 py-3">{user.emailVerifiedAt ? 'Verificata' : 'In attesa'}</td>
                <td className="px-4 py-3">
                  {new Intl.DateTimeFormat('it-IT', { dateStyle: 'medium' }).format(user.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
