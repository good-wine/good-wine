import { handleApi, json, parseBody, userAgent } from '@/lib/api'
import { clientIp, rateLimit } from '@/lib/auth/rate-limit'
import { createSession } from '@/lib/auth/session'
import { getDb } from '@/lib/db/client'
import { registerUser } from '@/lib/services/auth-service'
import { registerSchema } from '@/lib/validation'

export async function POST(request: Request) {
  return handleApi(request, async () => {
    const db = getDb()
    await rateLimit(db, `register:${clientIp(request)}`, 5, 60 * 60_000)
    const input = await parseBody(request, registerSchema)
    const result = await registerUser(db, input)
    await createSession(result.userId, userAgent(request))
    return json({
      ok: true,
      userId: result.userId,
      emailSent: result.emailSent,
      accountType: input.accountType,
      redirect: '/dashboard?benvenuto=1',
    })
  })
}
