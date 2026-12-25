import { env } from '@/lib/env'

const adsPushSnippet = '(adsbygoogle = window.adsbygoogle || []).push({});'

export function GoogleAdSense({ slot, nonce }: { slot?: string; nonce?: string }) {
  const clientId = env().NEXT_PUBLIC_ADSENSE_CLIENT_ID

  if (!clientId) return null

  return (
    <>
      <script
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`}
        async
        defer
        nonce={nonce}
      />
      {slot ? (
        <>
          <ins
            className="adsbygoogle block"
            data-ad-client={clientId}
            data-ad-slot={slot}
            data-ad-format="auto"
            data-full-width-responsive="true"
          ></ins>
          <script nonce={nonce} dangerouslySetInnerHTML={{ __html: adsPushSnippet }} />
        </>
      ) : null}
    </>
  )
}
