import { z } from 'zod'
import { handleApi, json, parseBody, requireApiUser } from '@/lib/api'
import { getDb } from '@/lib/db/client'
import { env } from '@/lib/env'
import { errors } from '@/lib/errors'
import { completeMockPayment } from '@/lib/services/payment-service'

const schema = z.object({
  payId: z.string().min(3),
  success: z.boolean(),
})

export async function POST(request: Request) {
  return handleApi(request, async () => {
    if (env().NODE_ENV === 'production') throw errors.notFound()
    const user = await requireApiUser()
    const input = await parseBody(request, schema)
    const bookingId = await completeMockPayment(getDb(), user, input.payId, input.success)
    return json({ ok: true, bookingId })
  })
}
