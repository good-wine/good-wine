import { sql } from 'drizzle-orm'
import { json } from '@/lib/api'
import { getDb } from '@/lib/db/client'

export const runtime = 'nodejs'

export function GET() {
  try {
    getDb().run(sql`select 1`)
    return json({ status: 'ok' })
  } catch (error) {
    console.error('[health] database check failed', error)
    return json({ status: 'unavailable' }, 503)
  }
}
