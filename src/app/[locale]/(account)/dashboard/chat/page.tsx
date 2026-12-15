import type { Metadata } from 'next'
import { requireUser } from '@/lib/auth/guards'
import { getService } from '@/config/catalog'
import { Chat } from '@/components/dashboard/chat'
import { getTranslations } from '@/i18n/getTranslations'
import { resolveLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'dashboard' })
  return { title: t('chat-eyebrow'), robots: { index: false, follow: false } }
}

export default async function DashboardChatPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ servizio?: string }>
}) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const t = await getTranslations({ locale, namespace: 'dashboard' })
  const tPortal = await getTranslations({ locale, namespace: 'portal' })
  const user = await requireUser(locale, '/dashboard/chat')
  const { servizio } = await searchParams
  const service = servizio ? getService(servizio, locale) : undefined

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-primary">{t('chat-eyebrow')}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{t('chat-title')}</h1>
        <p className="mt-2 text-muted-foreground">{t('chat-desc')}</p>
      </header>

      <Chat
        userId={user.id}
        userName={user.name}
        userEmail={user.email}
        prefill={
          service ? { subject: tPortal('chat-quote-subject', { name: service.name }) } : undefined
        }
      />
    </div>
  )
}
