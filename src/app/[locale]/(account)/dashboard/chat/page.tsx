import { requireUser } from '@/lib/auth/guards'
import { getService } from '@/config/catalog'
import { Chat } from '@/components/dashboard/chat'

export default async function DashboardChatPage({
  searchParams,
}: {
  searchParams: Promise<{ locale: string; servizio?: string }>
}) {
  const user = await requireUser('/dashboard/chat')
  const { locale, servizio } = await searchParams
  const service = servizio ? getService(servizio, locale as 'it' | 'en') : undefined

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-primary">Messaggi</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">I tuoi messaggi</h1>
        <p className="mt-2 text-muted-foreground">
          Scambia messaggi con il nostro team per richiedere preventivi o informazioni sui servizi.
        </p>
      </header>

      <Chat
        userId={user.id}
        userName={user.name}
        userEmail={user.email}
        prefill={service ? { subject: `Preventivo: ${service.name}` } : undefined}
      />
    </div>
  )
}
