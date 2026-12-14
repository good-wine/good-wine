import { AppError } from '../errors'
import { rateLimits } from '../db/schema'
import { eq } from 'drizzle-orm'
import type { DatabaseClient } from '../db/client'

export async function rateLimit(
  db: DatabaseClient,
  key: string,
  limit: number,
  windowMs: number,
): Promise<void> {
  const now = Date.now()
  const row = await db.select().from(rateLimits).where(eq(rateLimits.key, key)).limit(1).get()
  if (!row || row.resetAt.getTime() <= now) {
    await db
      .insert(rateLimits)
      .values({ key, count: 1, resetAt: new Date(now + windowMs), updatedAt: new Date() })
      .run()
    return
  }
  const nextCount = row.count + 1
  if (nextCount > limit) {
    const seconds = Math.max(1, Math.ceil((row.resetAt.getTime() - now) / 1000))
    throw new AppError(
      'RATE_LIMITED',
      `Troppe richieste. Riprova tra ${seconds < 60 ? `${seconds} secondi` : `${Math.ceil(seconds / 60)} minuti`}.`,
      429,
    )
  }
  await db
    .update(rateLimits)
    .set({ count: nextCount, updatedAt: new Date() })
    .where(eq(rateLimits.key, key))
    .run()
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0]?.trim() || 'unknown'
  return request.headers.get('x-real-ip')?.trim() || 'unknown'
}
