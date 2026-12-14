import { handleApi, json, parseBody } from '@/lib/api'
import { clientIp, rateLimit } from '@/lib/auth/rate-limit'
import { getDb } from '@/lib/db/client'
import { requestPasswordReset } from '@/lib/services/auth-service'
import { forgotPasswordSchema } from '@/lib/validation'

export async function POST(request: Request) {
  return handleApi(request, async () => {
    const db = getDb()
    await rateLimit(db, `forgot:${clientIp(request)}`, 5, 60 * 60_000)
    const input = await parseBody(request, forgotPasswordSchema)
    await rateLimit(db, `forgot:email:${input.email}`, 3, 60 * 60_000)
    await requestPasswordReset(db, input.email)
    return json({
      ok: true,
      message: 'Se l’indirizzo è registrato, riceverai un’email con le istruzioni.',
    })
  })
}
