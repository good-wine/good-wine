import { handleApi, json, requireApiUser } from '@/lib/api'
import { clientIp, rateLimit } from '@/lib/auth/rate-limit'
import { getDb } from '@/lib/db/client'
import { createPaymentSession } from '@/lib/services/payment-service'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handleApi(request, async () => {
    const user = await requireApiUser()
    const { id } = await params
    const db = getDb()
    await rateLimit(db, `booking:pay:${user.id}:${clientIp(request)}`, 10, 15 * 60_000)
    const payment = await createPaymentSession(db, user, id)
    return json({ ok: true, redirectUrl: payment.redirectUrl })
  })
}
