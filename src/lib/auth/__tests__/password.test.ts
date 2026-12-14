import { describe, it, expect } from 'vitest'
import { hashPassword, verifyPassword } from '../password'

describe('password hashing', () => {
  it('should hash and verify a password', async () => {
    const password = 'TestPassword123!'
    const hash = await hashPassword(password)
    const valid = await verifyPassword(password, hash)
    expect(valid.valid).toBe(true)
  })

  it('should reject incorrect password', async () => {
    const hash = await hashPassword('TestPassword123!')
    const valid = await verifyPassword('WrongPassword123!', hash)
    expect(valid.valid).toBe(false)
  })

  it('should produce different hashes for same password', async () => {
    const password = 'TestPassword123!'
    const hash1 = await hashPassword(password)
    const hash2 = await hashPassword(password)
    expect(hash1).not.toBe(hash2)
    expect((await verifyPassword(password, hash1)).valid).toBe(true)
    expect((await verifyPassword(password, hash2)).valid).toBe(true)
  })
})
