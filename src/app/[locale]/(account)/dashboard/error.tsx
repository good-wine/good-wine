'use client'

import { Button } from '@buonvino/react'
import { RefreshCw } from 'lucide-react'
import { useT } from '@/i18n/TProvider'

export default function BookingsError({ reset }: { reset: () => void }) {
  const { t } = useT()
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="grid size-16 place-items-center rounded-full bg-destructive/10 text-destructive mb-4">
        <RefreshCw className="size-6" aria-hidden />
      </div>
      <h2 className="font-display text-xl font-bold mb-2">{t('dashboard', 'error-title')}</h2>
      <p className="max-w-sm text-sm text-muted-foreground mb-6">{t('dashboard', 'error-desc')}</p>
      <Button onClick={() => reset()}>
        <RefreshCw className="size-4 mr-2" aria-hidden />
        {t('dashboard', 'reload')}
      </Button>
    </div>
  )
}
