import { handleApi, json, parseBody, userAgent } from '@/lib/api'
import { createSession } from '@/lib/auth/session'
import { getDb } from '@/lib/db/client'
import { mfaLoginVerify } from '@/lib/services/auth-service'
import { users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { mfaLoginVerifySchema } from '@/lib/validation'

export async function POST(request: Request) {
  return handleApi(request, async () => {
    const db = getDb()
    const input = await parseBody(request, mfaLoginVerifySchema)
    const { userId } = await mfaLoginVerify(db, input.challengeToken, input.code)
    const user = await db
      .select({ role: users.role })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1)
      .get()
    await createSession(userId, userAgent(request))
    return json({
      ok: true,
      redirect: user?.role === 'admin' ? '/admin' : '/dashboard',
    })
  })
}
