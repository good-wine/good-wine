'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Loader2, Send } from 'lucide-react'
import { formControlClass } from '@/components/forms/form-styles'
import { site } from '@/config/site'
import { cn } from '@/lib/cn'
import type { ChatConversation, ChatMessage, ChatViewer } from './chat-types'

const timeFormatter = new Intl.DateTimeFormat('it-IT', {
  hour: '2-digit',
  minute: '2-digit',
})

type OptimisticMessage = ChatMessage & {
  tempId: string
  status: 'sending' | 'sent' | 'error'
}

export function ChatRoom({
  conversation,
  myUserId,
  viewer,
  onBack,
}: {
  conversation: ChatConversation
  myUserId: string
  viewer: ChatViewer
  onBack?: () => void
}) {
  const [messages, setMessages] = useState<(ChatMessage | OptimisticMessage)[]>([])
  const [body, setBody] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const loadMessages = useCallback(
    async (silent = false) => {
      try {
        const response = await fetch(`/api/chat/conversations/${conversation.id}/messages`)
        if (!response.ok) throw new Error('Impossibile caricare i messaggi.')
        const data = await response.json()
        setMessages((current) => {
          // Mantieni i messaggi ottimistici non ancora confermati
          const optimistic = current.filter((m) => 'tempId' in m && m.status === 'sending')
          const confirmedIds = new Set((data.messages ?? []).map((m: ChatMessage) => m.id))
          // Rimuovi messaggi ottimistici già confermati dal server
          const filteredOptimistic = optimistic.filter(
            (m) => !confirmedIds.has(m.body as unknown as string),
          )
          return [...(data.messages ?? []), ...filteredOptimistic]
        })
        setError('')
      } catch {
        if (!silent) setError('Impossibile caricare i messaggi. Ricarica la pagina.')
      } finally {
        setLoading(false)
      }
    },
    [conversation.id],
  )

  useEffect(() => {
    const timer = setTimeout(() => loadMessages(), 0)
    return () => clearTimeout(timer)
  }, [loadMessages])

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') void loadMessages(true)
    }, 15000)
    return () => clearInterval(interval)
  }, [loadMessages])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: 'end' })
  }, [messages])

  const counterparty = viewer === 'admin' ? (conversation.userName ?? 'Cliente') : site.brand
  const counterpartyInitial =
    viewer === 'admin' ? (conversation.userName?.[0] ?? 'C') : site.monogram
  const counterpartyDetail =
    viewer === 'admin' ? (conversation.userEmail ?? '') : 'Risposta personale'

  async function sendMessage(event: React.FormEvent) {
    event.preventDefault()
    const trimmed = body.trim()
    if (!trimmed || pending) return
    setError('')
    setPending(true)

    const tempId = `temp-${Date.now()}`
    const optimisticMessage: OptimisticMessage = {
      id: tempId,
      conversationId: conversation.id,
      senderId: myUserId,
      body: trimmed,
      readAt: null,
      createdAt: Date.now(),
      tempId,
      status: 'sending',
    }

    // Optimistic UI: mostra immediatamente il messaggio
    setMessages((current) => [...current, optimisticMessage])
    setBody('')

    try {
      const response = await fetch(`/api/chat/conversations/${conversation.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: trimmed }),
      })
      if (!response.ok) throw new Error('Invio non riuscito.')
      const data = await response.json()
      // Sostituisci il messaggio ottimistico con quello confermato dal server
      setMessages((current) =>
        current.map((m) =>
          'tempId' in m && m.tempId === tempId ? { ...data.message, status: 'sent' as const } : m,
        ),
      )
    } catch {
      setMessages((current) =>
        current.map((m) =>
          'tempId' in m && m.tempId === tempId ? { ...m, status: 'error' as const } : m,
        ),
      )
      setError('Impossibile inviare il messaggio. Riprova.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b border-border bg-background px-4 py-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="-ml-1 grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:hidden"
            aria-label="Torna alle conversazioni"
          >
            <ArrowLeft className="size-4" aria-hidden />
          </button>
        )}
        <span
          className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
          aria-hidden
        >
          {counterpartyInitial}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{conversation.subject}</p>
          <p className="truncate text-xs text-muted-foreground">
            {counterparty}
            {counterpartyDetail ? ` · ${counterpartyDetail}` : ''}
          </p>
        </div>
        <span
          className={cn(
            'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium max-[380px]:hidden',
            conversation.status === 'open'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-border bg-muted text-muted-foreground',
          )}
        >
          <span
            className={cn(
              'size-1.5 rounded-full',
              conversation.status === 'open' ? 'bg-emerald-500' : 'bg-muted-foreground',
            )}
            aria-hidden
          />
          {conversation.status === 'open' ? 'Aperta' : 'Chiusa'}
        </span>
      </header>

      <div
        role="log"
        aria-label="Messaggi della conversazione"
        aria-live="polite"
        className="flex-1 space-y-3 overflow-y-auto bg-muted/20 p-4"
      >
        {loading ? (
          <p className="py-6 text-center text-sm text-muted-foreground" role="status">
            Caricamento messaggi…
          </p>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
            <p className="text-sm">Nessun messaggio ancora.</p>
            <p className="mt-1 text-xs">Scrivi il primo messaggio qui sotto.</p>
          </div>
        ) : (
          messages.map((message) => {
            const isOptimistic = 'tempId' in message
            const mine = message.senderId === myUserId
            const isSending = isOptimistic && message.status === 'sending'
            const hasError = isOptimistic && message.status === 'error'

            return (
              <div
                key={message.id}
                className={cn('flex w-full gap-2', mine ? 'justify-end' : 'justify-start')}
              >
                {!mine && !isOptimistic && (
                  <span
                    className="mt-5 grid size-7 shrink-0 place-items-center self-start rounded-full bg-primary/10 text-[10px] font-bold text-primary"
                    aria-hidden
                  >
                    {counterpartyInitial}
                  </span>
                )}
                <div className={cn('max-w-[85%] sm:max-w-[75%]', mine && 'items-end text-right')}>
                  <div
                    className={cn(
                      'rounded-2xl px-3 py-2 text-sm leading-relaxed break-words whitespace-pre-wrap transition-all duration-300',
                      mine
                        ? isSending || hasError
                          ? 'rounded-br-sm bg-muted border border-dashed text-muted-foreground'
                          : 'rounded-br-sm bg-primary text-primary-foreground'
                        : 'rounded-bl-sm border border-border bg-background text-foreground',
                    )}
                  >
                    {hasError && <span className="mr-2">⚠️ </span>}
                    {message.body}
                    {isSending && (
                      <span className="ml-2 text-[10px]">
                        <Loader2 className="size-3.5 animate-spin" aria-hidden />
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {isSending ? 'Invio…' : timeFormatter.format(new Date(message.createdAt))}
                    {hasError && <span className="text-destructive"> errore</span>}
                  </p>
                </div>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <footer className="border-t border-border bg-background p-3">
        {error && (
          <p className="mb-2 text-xs text-destructive" role="alert">
            {error}
          </p>
        )}
        <form onSubmit={sendMessage} className="flex items-end gap-2">
          <label className="sr-only" htmlFor="chat-message-input">
            Scrivi un messaggio
          </label>
          <textarea
            id="chat-message-input"
            className={cn(formControlClass, 'max-h-32 min-h-11 resize-none py-2.5')}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                event.currentTarget.form?.requestSubmit()
              }
            }}
            placeholder="Scrivi un messaggio…"
            rows={1}
            maxLength={4000}
            disabled={pending}
          />
          <button
            type="submit"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50"
            disabled={pending || !body.trim()}
            aria-label="Invia messaggio"
          >
            <Send className="size-4" aria-hidden />
          </button>
        </form>
      </footer>
    </div>
  )
}
