import { handleApi, json } from '@/lib/api'
import { getDb } from '@/lib/db/client'
import { handleNexiWebhook } from '@/lib/services/payment-service'

export async function POST(request: Request) {
  return handleApi(
    request,
    async () => {
      const rawBody = await request.text()
      const result = await handleNexiWebhook(getDb(), rawBody, request.headers)
      return json({ received: true, ...result })
    },
    { sameOrigin: false },
  )
}
