import { handleApi, json, parseBody } from '@/lib/api'
import { clientIp, rateLimit } from '@/lib/auth/rate-limit'
import { getDb } from '@/lib/db/client'
import { submitContactMessage } from '@/lib/services/contact-service'
import { contactSchema } from '@/lib/validation'

export async function POST(request: Request) {
  return handleApi(request, async () => {
    const db = getDb()
    await rateLimit(db, `contact:${clientIp(request)}`, 5, 60 * 60_000)
    const input = await parseBody(request, contactSchema)
    if (input.website) {
      return json({ ok: true })
    }
    const result = await submitContactMessage(db, input)
    return json({ ok: true, id: result.id })
  })
}
