'use client'

import Script from 'next/script'
import { env } from '@/lib/env'

export function AhrefsAnalytics() {
  const key = env().NEXT_PUBLIC_AHREFS_ANALYTICS_KEY

  if (!key) return null

  return (
    <Script
      src="https://analytics.ahrefs.com/analytics.js"
      data-key={key}
      async
      strategy="afterInteractive"
    />
  )
}
