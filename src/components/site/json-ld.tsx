export function JsonLd({ id, data, nonce }: { id: string; data: unknown; nonce?: string }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c')

  return (
    <script
      type="application/ld+json"
      id={id}
      nonce={nonce}
      dangerouslySetInnerHTML={{ __html: json }}
    />
  )
}
