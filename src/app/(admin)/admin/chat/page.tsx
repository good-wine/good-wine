import type { Metadata } from 'next'
import { requireAdmin } from '@/lib/auth/guards'
import { Chat } from '@/components/dashboard/chat'

export const metadata: Metadata = {
  title: 'Messaggi',
  robots: { index: false, follow: false },
}

export default async function AdminChatPage() {
  const user = await requireAdmin()

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-primary">Messaggi</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Conversazioni</h1>
        <p className="mt-2 text-muted-foreground">
          Rispondi alle richieste di preventivo e alle domande dei clienti registrati.
        </p>
      </header>

      <Chat userId={user.id} viewer="admin" />
    </div>
  )
}
