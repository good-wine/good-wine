'use client'

import { useCallback, useEffect, useState } from 'react'
import { Clock3, MessageCircle, UserRound } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useT } from '@/i18n/TProvider'
import { intlLocale } from '@/i18n/routing'
import type { ChatConversation, ChatViewer } from './chat-types'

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
  const { locale, t } = useT()
  const dateFormatter = new Intl.DateTimeFormat(intlLocale(locale), {
    day: 'numeric',
    month: 'short',
  })
  const [conversations, setConversations] = useState<ChatConversation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadConversations = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(endpoint)
      if (!response.ok) throw new Error(t('portal', 'chat-load-failed'))
      const data = await response.json()
      setConversations(data.conversations ?? [])
    } catch {
      setError(t('portal', 'chat-load-failed'))
    } finally {
      setLoading(false)
    }
  }, [endpoint, t])

  useEffect(() => {
    const timer = setTimeout(loadConversations, 0)
    return () => clearTimeout(timer)
  }, [loadConversations, refreshKey])

  if (loading) {
    return (
      <p className="px-4 py-6 text-sm text-muted-foreground" role="status">
        {t('portal', 'chat-loading')}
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
          {t('portal', 'chat-retry')}
        </button>
      </div>
    )
  }

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-4 py-10 text-center text-muted-foreground">
        <MessageCircle className="size-6 opacity-40" aria-hidden />
        <p className="text-sm">{t('portal', 'chat-empty-title')}</p>
        <p className="text-xs">
          {viewer === 'admin'
            ? t('portal', 'chat-empty-admin')
            : t('portal', 'chat-empty-customer')}
        </p>
      </div>
    )
  }

  return (
    <ul className="space-y-1 px-2 py-2" aria-label={t('portal', 'chat-list-aria')}>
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
                      ? t('portal', 'chat-status-open')
                      : t('portal', 'chat-status-closed')}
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
