import { handleApi, json, parseBody, userAgent } from '@/lib/api'
import { createSession } from '@/lib/auth/session'
import { getDb } from '@/lib/db/client'
import { resetPassword } from '@/lib/services/auth-service'
import { resetPasswordSchema } from '@/lib/validation'

export async function POST(request: Request) {
  return handleApi(request, async () => {
    const input = await parseBody(request, resetPasswordSchema)
    const userId = await resetPassword(getDb(), input.token, input.password)
    await createSession(userId, userAgent(request))
    return json({ ok: true, redirect: '/dashboard?password-aggiornata=1' })
  })
}
