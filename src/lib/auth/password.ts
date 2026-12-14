import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

const SCRYPT_N = 131_072
const SCRYPT_R = 8
const SCRYPT_P = 1
const KEY_LENGTH = 64
// ~128 * r * N byte di RAM per derivazione; 256 MB danno margine di sicurezza
const MAX_MEMORY = 256 * 1024 * 1024

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password.normalize('NFKC'),
      salt,
      KEY_LENGTH,
      { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P, maxmem: MAX_MEMORY },
      (error, key) => {
        if (error) reject(error)
        else resolve(key)
      },
    )
  })
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16)
  const key = await deriveKey(password, salt)
  return [
    'scrypt',
    SCRYPT_N,
    SCRYPT_R,
    SCRYPT_P,
    salt.toString('base64url'),
    key.toString('base64url'),
  ].join('$')
}

export function needsRehash(stored: string): boolean {
  const parts = stored.split('$')
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false
  return (
    Number(parts[1]) !== SCRYPT_N || Number(parts[2]) !== SCRYPT_R || Number(parts[3]) !== SCRYPT_P
  )
}

export type PasswordVerifyResult = {
  valid: boolean
  needsRehash: boolean
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<PasswordVerifyResult> {
  const parts = stored.split('$')
  if (parts.length !== 6 || parts[0] !== 'scrypt') return { valid: false, needsRehash: true }
  const n = Number(parts[1])
  const r = Number(parts[2])
  const p = Number(parts[3])
  if (!Number.isInteger(n) || !Number.isInteger(r) || !Number.isInteger(p))
    return { valid: false, needsRehash: true }
  const salt = Buffer.from(parts[4] ?? '', 'base64url')
  const expected = Buffer.from(parts[5] ?? '', 'base64url')
  if (salt.length < 16 || expected.length !== KEY_LENGTH) return { valid: false, needsRehash: true }

  const key = await new Promise<Buffer>((resolve, reject) => {
    scrypt(
      password.normalize('NFKC'),
      salt,
      KEY_LENGTH,
      { N: n, r, p, maxmem: MAX_MEMORY },
      (error, derived) => {
        if (error) reject(error)
        else resolve(derived)
      },
    )
  })
  return { valid: timingSafeEqual(key, expected), needsRehash: needsRehash(stored) }
}

export const passwordSchema = {
  min: 8,
  max: 128,
}
