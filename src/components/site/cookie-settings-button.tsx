'use client'

import { cn } from '@/lib/cn'

export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex text-muted-foreground transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none',
        className,
      )}
      onClick={() => window.dispatchEvent(new Event('cookie-consent:open'))}
    >
      Impostazioni cookie
    </button>
  )
}
