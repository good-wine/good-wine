import { randomBytes, createHash, timingSafeEqual } from 'node:crypto'

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function generateToken(bytes = 32): string {
  return randomBytes(bytes).toString('base64url')
}

export function tokenHashMatches(a: string, b: string): boolean {
  const bufferA = Buffer.from(a)
  const bufferB = Buffer.from(b)
  if (bufferA.length !== bufferB.length) return false
  return timingSafeEqual(bufferA, bufferB)
}

export function expiresIn(amount: number, unit: 'minutes' | 'hours' | 'days'): Date {
  const multipliers = { minutes: 60_000, hours: 3_600_000, days: 86_400_000 }
  return new Date(Date.now() + amount * multipliers[unit])
}

export function verifyToken(token: string, hash: string): boolean {
  return tokenHashMatches(hashToken(token), hash)
}

export function generateTokenPair(bytes = 32): { token: string; hash: string } {
  const token = generateToken(bytes)
  return { token, hash: hashToken(token) }
}
