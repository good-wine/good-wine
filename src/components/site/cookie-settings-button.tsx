'use client'

import { cn } from '@/lib/cn'
import { useT } from '@/i18n/TProvider'

export function CookieSettingsButton({ className }: { className?: string }) {
  const { t } = useT()

  return (
    <button
      type="button"
      className={cn(
        'inline-flex text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        className,
      )}
      onClick={() => window.dispatchEvent(new Event('cookie-consent:open'))}
    >
      {t('footer', 'impostazioni-cookie')}
    </button>
  )
}
