import type { Metadata } from 'next'
import { requireAdmin } from '@/lib/auth/guards'
import { Chat } from '@/components/dashboard/chat'
import { getTranslations } from '@/i18n/getTranslations'
import { resolveLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'admin' })
  return { title: t('meta-chat'), robots: { index: false, follow: false } }
}

export default async function AdminChatPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const t = await getTranslations({ locale, namespace: 'admin' })
  const user = await requireAdmin(locale)

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-primary">{t('eyebrow')}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{t('chat-title')}</h1>
        <p className="mt-2 text-muted-foreground">{t('chat-desc')}</p>
      </header>

      <Chat userId={user.id} viewer="admin" />
    </div>
  )
}
