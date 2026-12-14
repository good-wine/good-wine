import { handleApi, json, requireApiUser } from '@/lib/api'
import { clientIp, rateLimit } from '@/lib/auth/rate-limit'
import { getDb } from '@/lib/db/client'
import { resendVerification } from '@/lib/services/auth-service'

export async function POST(request: Request) {
  return handleApi(request, async () => {
    const user = await requireApiUser()
    const db = getDb()
    await rateLimit(db, `resend-verification:${user.id}:${clientIp(request)}`, 3, 60 * 60_000)
    const result = await resendVerification(db, user.id)
    return json({ ok: true, emailSent: result.emailSent })
  })
}
