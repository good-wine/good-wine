import { notFound, redirect } from 'next/navigation'
import { localizedPath, resolveLocale } from '@/i18n/routing'
import { isProductionSite } from '@/lib/runtime'

export default async function RegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  if (isProductionSite()) notFound()
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  redirect(localizedPath(locale, '/contatti'))
}
