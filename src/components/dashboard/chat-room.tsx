'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Loader2, Send } from 'lucide-react'
import { formControlClass } from '@/components/forms/form-styles'
import { LogoBadge } from '@/components/site/logo'
import { site } from '@/config/site'
import { cn } from '@/lib/cn'
import { useT } from '@/i18n/TProvider'
import { intlLocale } from '@/i18n/routing'
import type { ChatConversation, ChatMessage, ChatViewer } from './chat-types'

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
  const { locale, t } = useT()
  const timeFormatter = new Intl.DateTimeFormat(intlLocale(locale), {
    hour: '2-digit',
    minute: '2-digit',
  })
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
        if (!response.ok) throw new Error(t('portal', 'chat-messages-load-failed'))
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
        if (!silent) setError(t('portal', 'chat-messages-load-failed-reload'))
      } finally {
        setLoading(false)
      }
    },
    [conversation.id, t],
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

  const counterparty =
    viewer === 'admin' ? (conversation.userName ?? t('portal', 'chat-customer')) : site.brand
  const counterpartyInitial = viewer === 'admin' ? (conversation.userName?.[0] ?? 'C') : null
  const counterpartyDetail =
    viewer === 'admin' ? (conversation.userEmail ?? '') : t('portal', 'chat-personal-reply')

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
      if (!response.ok) throw new Error(t('portal', 'chat-send-failed'))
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
      setError(t('portal', 'chat-send-failed-retry'))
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
            aria-label={t('portal', 'chat-back-conversations')}
          >
            <ArrowLeft className="size-4" aria-hidden />
          </button>
        )}
        {viewer === 'admin' ? (
          <span
            className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
            aria-hidden
          >
            {counterpartyInitial}
          </span>
        ) : (
          <LogoBadge size="sm" className="rounded-full" />
        )}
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
              ? 'border-emerald-500/30 bg-[var(--color-emerald-500)]/10 text-[var(--color-emerald-700)] dark:text-emerald-300'
              : 'border-border bg-muted text-muted-foreground',
          )}
        >
          <span
            className={cn(
              'size-1.5 rounded-full',
              conversation.status === 'open'
                ? 'bg-[var(--color-emerald-500)]'
                : 'bg-muted-foreground',
            )}
            aria-hidden
          />
          {conversation.status === 'open'
            ? t('portal', 'chat-status-open')
            : t('portal', 'chat-status-closed')}
        </span>
      </header>

      <div
        role="log"
        aria-label={t('portal', 'chat-log-aria')}
        aria-live="polite"
        className="flex-1 space-y-3 overflow-y-auto bg-muted/20 p-4"
      >
        {loading ? (
          <p className="py-6 text-center text-sm text-muted-foreground" role="status">
            {t('portal', 'chat-messages-loading')}
          </p>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center text-muted-foreground">
            <p className="text-sm">{t('portal', 'chat-no-messages')}</p>
            <p className="mt-1 text-xs">{t('portal', 'chat-no-messages-hint')}</p>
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
                {!mine &&
                  !isOptimistic &&
                  (viewer === 'admin' ? (
                    <span
                      className="mt-5 grid size-7 shrink-0 place-items-center self-start rounded-full bg-primary/10 text-[10px] font-bold text-primary"
                      aria-hidden
                    >
                      {counterpartyInitial}
                    </span>
                  ) : (
                    <LogoBadge size="xs" className="mt-5 self-start rounded-full" />
                  ))}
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
                    {isSending
                      ? t('portal', 'chat-sending')
                      : timeFormatter.format(new Date(message.createdAt))}
                    {hasError && (
                      <span className="text-destructive"> {t('portal', 'chat-error-label')}</span>
                    )}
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
            {t('portal', 'chat-write-label')}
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
            placeholder={t('portal', 'chat-placeholder')}
            rows={1}
            maxLength={4000}
            disabled={pending}
          />
          <button
            type="submit"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50"
            disabled={pending || !body.trim()}
            aria-label={t('portal', 'chat-send-aria')}
          >
            <Send className="size-4" aria-hidden />
          </button>
        </form>
      </footer>
    </div>
  )
}
