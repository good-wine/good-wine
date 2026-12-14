import { handleApi, json, parseBody, requireApiAdmin } from '@/lib/api'
import { getDb } from '@/lib/db/client'
import { mfaEnrollConfirm } from '@/lib/services/auth-service'
import { mfaVerifySchema } from '@/lib/validation'

export async function POST(request: Request) {
  return handleApi(request, async () => {
    const user = await requireApiAdmin()
    const db = getDb()
    const input = await parseBody(request, mfaVerifySchema)
    await mfaEnrollConfirm(db, user.id, input.code)
    return json({ ok: true })
  })
}
