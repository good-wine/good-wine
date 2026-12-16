'use client'

import { useT } from '@/i18n/TProvider'
import { Button, Card, CardContent } from '@buonvino/react'

export function RouteError({ error, reset }: { error: Error; reset: () => void }) {
  const { t } = useT()

  return (
    <section className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
      <Card className="max-w-sm w-full">
        <CardContent className="p-8">
          <h2 className="text-2xl font-bold">{t('common', 'errore-titolo')}</h2>
          <p className="mt-2 text-muted-foreground">{error.message}</p>
          <Button
            onClick={() => reset()}
            variant="default"
            size="lg"
            className="mt-6 w-full"
          >
            {t('common', 'riprova')}
          </Button>
        </CardContent>
      </Card>
    </section>
  )
}
