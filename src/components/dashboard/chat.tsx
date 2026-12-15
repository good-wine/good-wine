'use client'

import { useState } from 'react'
import { ArrowLeft, MessageCircle, Plus } from 'lucide-react'
import { formControlClass } from '@/components/forms/form-styles'
import { cn } from '@/lib/cn'
import { useT } from '@/i18n/TProvider'
import { ChatList } from './chat-list'
import { ChatRoom } from './chat-room'
import type { ChatConversation, ChatViewer } from './chat-types'

export function Chat({
  userId,
  viewer = 'customer',
  userName,
  userEmail,
  prefill,
}: {
  userId: string
  viewer?: ChatViewer
  userName?: string
  userEmail?: string
  prefill?: { subject: string; body?: string }
}) {
  const { t } = useT()
  const [selected, setSelected] = useState<ChatConversation | null>(null)
  const [creating, setCreating] = useState(Boolean(prefill?.subject))
  const [newSubject, setNewSubject] = useState(prefill?.subject ?? '')
  const [newBody, setNewBody] = useState(prefill?.body ?? '')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const endpoint = viewer === 'admin' ? '/api/admin/chat/conversations' : '/api/chat/conversations'
  const showList = !creating && !selected

  async function createConversation() {
    if (!newSubject.trim() || !newBody.trim() || pending) return
    setError('')
    setPending(true)
    try {
      const response = await fetch('/api/chat/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: newSubject.trim(),
          body: newBody.trim(),
        }),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(data?.error?.message ?? t('portal', 'chat-create-failed'))
      }
      const data = await response.json()
      setSelected({
        id: data.conversationId,
        subject: data.conversation?.subject ?? newSubject.trim(),
        status: data.conversation?.status ?? 'open',
        lastMessageAt: data.conversation?.lastMessageAt ?? Date.now(),
        userName,
        userEmail,
      })
      setNewSubject('')
      setNewBody('')
      setCreating(false)
      setRefreshKey((key) => key + 1)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('portal', 'chat-start-failed'))
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex h-[calc(100dvh-20rem)] min-h-[24rem] overflow-hidden rounded-xl border border-border bg-background shadow-sm lg:h-[clamp(30rem,70vh,46rem)]">
      <aside
        className={cn(
          'w-full shrink-0 flex-col border-border lg:flex lg:w-80 lg:border-r',
          showList ? 'flex' : 'hidden',
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <MessageCircle className="size-4 text-primary" aria-hidden />
            {viewer === 'admin'
              ? t('portal', 'chat-conversations')
              : t('portal', 'chat-your-messages')}
          </p>
          {viewer === 'customer' && (
            <button
              type="button"
              onClick={() => {
                setError('')
                setCreating(true)
              }}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none active:scale-[0.97]"
            >
              <Plus className="size-3.5" aria-hidden />
              {t('portal', 'chat-new')}
            </button>
          )}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <ChatList
            endpoint={endpoint}
            viewer={viewer}
            selectedId={selected?.id}
            refreshKey={refreshKey}
            onSelect={setSelected}
          />
        </div>
      </aside>

      <div className={cn('min-w-0 flex-1 flex-col lg:flex', showList ? 'hidden' : 'flex')}>
        {creating && !selected ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="-ml-1 grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                aria-label={t('portal', 'chat-back-conversations')}
              >
                <ArrowLeft className="size-4" aria-hidden />
              </button>
              <p className="text-sm font-semibold">{t('portal', 'chat-new-conversation')}</p>
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                void createConversation()
              }}
              className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6"
            >
              <div>
                <label className="text-sm font-medium" htmlFor="chat-subject">
                  {t('portal', 'chat-subject')}
                </label>
                <input
                  id="chat-subject"
                  className={cn(formControlClass, 'mt-1')}
                  value={newSubject}
                  onChange={(event) => setNewSubject(event.target.value)}
                  placeholder={t('portal', 'chat-subject-placeholder')}
                  maxLength={160}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium" htmlFor="chat-first-message">
                  {t('portal', 'chat-first-message')}
                </label>
                <textarea
                  id="chat-first-message"
                  className={cn(formControlClass, 'mt-1 min-h-32 resize-y')}
                  value={newBody}
                  onChange={(event) => setNewBody(event.target.value)}
                  placeholder={t('portal', 'chat-first-placeholder')}
                  maxLength={4000}
                  rows={6}
                  required
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  {t('portal', 'chat-first-help')}
                </p>
              </div>
              {error && (
                <p className="text-sm text-destructive" role="alert">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={pending}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pending ? t('portal', 'chat-creating') : t('portal', 'chat-create')}
              </button>
            </form>
          </div>
        ) : selected ? (
          <ChatRoom
            conversation={selected}
            myUserId={userId}
            viewer={viewer}
            onBack={() => setSelected(null)}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
            <MessageCircle className="size-8 text-muted-foreground/40" aria-hidden />
            <h2 className="text-lg font-bold">{t('portal', 'chat-select-title')}</h2>
            <p className="max-w-sm text-sm text-muted-foreground">
              {viewer === 'admin'
                ? t('portal', 'chat-select-admin')
                : t('portal', 'chat-select-customer')}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
