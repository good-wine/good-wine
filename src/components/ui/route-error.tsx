'use client'

import { useT } from '@/i18n/TProvider'

export function RouteError({ error, reset }: { error: Error; reset: () => void }) {
  const { t } = useT()

  return (
    <section className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
      <h2 className="text-2xl font-bold">{t('common', 'errore-titolo')}</h2>
      <p className="mt-2 text-muted-foreground">{error.message}</p>
      <button
        onClick={() => reset()}
        className="mt-6 inline-flex items-center gap-2 rounded-lg border bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
      >
        {t('common', 'riprova')}
      </button>
    </section>
  )
}
