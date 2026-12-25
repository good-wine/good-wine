import { env } from '@/lib/env'

export function AhrefsAnalytics({ nonce }: { nonce?: string }) {
  const key = env().NEXT_PUBLIC_AHREFS_ANALYTICS_KEY

  if (!key) return null

  return (
    <script
      src="https://analytics.ahrefs.com/analytics.js"
      data-key={key}
      async
      defer
      nonce={nonce}
    />
  )
}
