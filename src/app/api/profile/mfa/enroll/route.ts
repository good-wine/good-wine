import { handleApi, json, parseBody, requireApiAdmin } from '@/lib/api'
import { getDb } from '@/lib/db/client'
import { mfaEnrollStart } from '@/lib/services/auth-service'
import { z } from 'zod'

export async function POST(request: Request) {
  return handleApi(request, async () => {
    const user = await requireApiAdmin()
    const db = getDb()
    await parseBody(request, z.object({}))
    const result = await mfaEnrollStart(db, user.id, user.email)
    return json({
      ok: true,
      secret: result.secret,
      otpauthUrl: result.otpauthUrl,
      backupCodes: result.backupCodes,
    })
  })
}
