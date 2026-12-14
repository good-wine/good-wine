import { describe, it, expect } from 'vitest'
import { generateToken, generateTokenPair, hashToken, verifyToken } from '../tokens'

describe('token utilities', () => {
  it('should generate and verify token', () => {
    const { token, hash } = generateTokenPair()
    expect(token.length).toBeGreaterThan(0)
    expect(hash).toHaveLength(64)
    expect(verifyToken(token, hash)).toBe(true)
  })

  it('should reject incorrect token', () => {
    const { hash } = generateTokenPair()
    const otherToken = generateToken()
    expect(verifyToken(otherToken, hash)).toBe(false)
  })

  it('should hash token deterministically', () => {
    const token = 'a'.repeat(48)
    const hash1 = hashToken(token)
    const hash2 = hashToken(token)
    expect(hash1).toBe(hash2)
    expect(hash1).toHaveLength(64)
  })

  it('should generate unique tokens', () => {
    const tokens = new Set<string>()
    for (let i = 0; i < 100; i++) {
      tokens.add(generateToken())
    }
    expect(tokens.size).toBe(100)
  })
})
