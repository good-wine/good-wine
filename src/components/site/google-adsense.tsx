'use client'

import Script from 'next/script'
import { env } from '@/lib/env'

export function GoogleAdSense({
  slot,
  style = { display: 'block' },
}: {
  slot: string
  style?: React.CSSProperties
}) {
  const clientId = env().NEXT_PUBLIC_ADSENSE_CLIENT_ID

  if (!clientId) return null

  return (
    <>
      <Script
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`}
        async
        strategy="afterInteractive"
      />
      <ins
        className="adsbygoogle"
        style={style}
        data-ad-client={clientId}
        data-ad-slot={slot}
      ></ins>
    </>
  )
}
