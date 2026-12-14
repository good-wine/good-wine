import { handleApi, json, parseBody, userAgent } from '@/lib/api'
import { clientIp, rateLimit } from '@/lib/auth/rate-limit'
import { createSession } from '@/lib/auth/session'
import { getDb } from '@/lib/db/client'
import { authenticate, mfaLoginChallenge } from '@/lib/services/auth-service'
import { loginSchema } from '@/lib/validation'

export async function POST(request: Request) {
  return handleApi(request, async () => {
    const db = getDb()
    await rateLimit(db, `login:ip:${clientIp(request)}`, 10, 15 * 60_000)
    const input = await parseBody(request, loginSchema)
    await rateLimit(db, `login:email:${input.email}`, 5, 15 * 60_000)

    const user = await authenticate(db, input.email, input.password)
    if (user.totpEnabledAt) {
      const { challengeToken } = await mfaLoginChallenge(db, user.id)
      return json({ ok: true, mfaRequired: true, challengeToken })
    }
    await createSession(user.id, userAgent(request))

    return json({
      ok: true,
      redirect: user.role === 'admin' ? '/admin' : '/dashboard',
      needsVerification: !user.emailVerifiedAt,
    })
  })
}
