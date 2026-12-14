'use client'

import { useCallback, useEffect, useState } from 'react'
import { Clock3, MessageCircle, UserRound } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { ChatConversation, ChatViewer } from './chat-types'

const dateFormatter = new Intl.DateTimeFormat('it-IT', {
  day: 'numeric',
  month: 'short',
})

export function ChatList({
  endpoint,
  viewer,
  selectedId,
  refreshKey,
  onSelect,
}: {
  endpoint: string
  viewer: ChatViewer
  selectedId?: string
  refreshKey?: number
  onSelect: (conversation: ChatConversation) => void
}) {
  const [conversations, setConversations] = useState<ChatConversation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadConversations = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(endpoint)
      if (!response.ok) throw new Error('Impossibile caricare le conversazioni.')
      const data = await response.json()
      setConversations(data.conversations ?? [])
    } catch {
      setError('Impossibile caricare le conversazioni.')
    } finally {
      setLoading(false)
    }
  }, [endpoint])

  useEffect(() => {
    const timer = setTimeout(loadConversations, 0)
    return () => clearTimeout(timer)
  }, [loadConversations, refreshKey])

  if (loading) {
    return (
      <p className="px-4 py-6 text-sm text-muted-foreground" role="status">
        Caricamento conversazioni…
      </p>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-start gap-2 px-4 py-6 text-sm">
        <p className="text-destructive" role="alert">
          {error}
        </p>
        <button
          type="button"
          onClick={loadConversations}
          className="min-h-8 font-semibold text-primary underline-offset-4 hover:underline"
        >
          Riprova
        </button>
      </div>
    )
  }

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-4 py-10 text-center text-muted-foreground">
        <MessageCircle className="size-6 opacity-40" aria-hidden />
        <p className="text-sm">Nessuna conversazione.</p>
        <p className="text-xs">
          {viewer === 'admin'
            ? 'Le richieste dei clienti appariranno qui.'
            : 'Avvia una nuova conversazione per richiedere un preventivo.'}
        </p>
      </div>
    )
  }

  return (
    <ul className="space-y-1 px-2 py-2" aria-label="Conversazioni">
      {conversations.map((conversation) => {
        const active = conversation.id === selectedId
        return (
          <li key={conversation.id}>
            <button
              type="button"
              onClick={() => onSelect(conversation)}
              aria-current={active ? 'true' : undefined}
              className={cn(
                'flex w-full min-h-14 items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm transition-colors',
                'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                active
                  ? 'border-primary/30 bg-primary/10'
                  : 'border-transparent hover:border-border/60 hover:bg-muted',
              )}
            >
              <span
                className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
                aria-hidden
              >
                {viewer === 'admin'
                  ? (conversation.userName?.[0] ?? <UserRound className="size-4" />)
                  : conversation.subject[0]}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{conversation.subject}</span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {viewer === 'admin' && conversation.userName
                    ? conversation.userName
                    : conversation.status === 'open'
                      ? 'Aperta'
                      : 'Chiusa'}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                <Clock3 className="size-3" aria-hidden />
                {dateFormatter.format(new Date(conversation.lastMessageAt))}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
