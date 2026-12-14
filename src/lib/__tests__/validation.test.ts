import { describe, it, expect } from 'vitest'
import {
  registerSchema,
  loginSchema,
  contactSchema,
  bookingCreateSchema,
  slotCreateSchema,
  companyProfileSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  acceptInvitationSchema,
} from '../validation'

describe('validation schemas', () => {
  describe('registerSchema', () => {
    it('should accept valid individual registration', () => {
      const result = registerSchema.safeParse({
        accountType: 'private',
        name: 'Mario Rossi',
        email: 'mario@test.it',
        password: 'Test1234!',
        confirmPassword: 'Test1234!',
        privacy: true,
      })
      expect(result.success).toBe(true)
    })

    it('should accept valid company registration', () => {
      const result = registerSchema.safeParse({
        accountType: 'business',
        name: 'Mario Rossi',
        email: 'mario@azienda.it',
        password: 'Test1234!',
        confirmPassword: 'Test1234!',
        privacy: true,
        companyName: 'Azienda SRL',
        vatNumber: '12345678901',
        taxCode: 'RSSMRA80A01H501U',
        billingEmail: 'admin@azienda.it',
        companyPhone: '+39 02 1234567',
        address: 'Via Roma 1',
        city: 'Milano',
        postalCode: '20100',
        country: 'IT',
        sdiCode: 'ABC1234',
        pec: 'azienda@pec.it',
      })
      expect(result.success).toBe(true)
    })

    it('should reject mismatched passwords', () => {
      const result = registerSchema.safeParse({
        accountType: 'private',
        name: 'Mario Rossi',
        email: 'mario@test.it',
        password: 'Test1234!',
        confirmPassword: 'Different123!',
        privacy: true,
        website: '',
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.flatten().fieldErrors.confirmPassword).toBeDefined()
      }
    })

    it('should reject weak password', () => {
      const result = registerSchema.safeParse({
        accountType: 'private',
        name: 'Mario Rossi',
        email: 'mario@test.it',
        password: 'weak',
        confirmPassword: 'weak',
        privacy: true,
        website: '',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('loginSchema', () => {
    it('should accept valid credentials', () => {
      const result = loginSchema.safeParse({
        email: 'test@test.it',
        password: 'password123',
      })
      expect(result.success).toBe(true)
    })
  })

  describe('contactSchema', () => {
    it('should accept valid contact form', () => {
      const result = contactSchema.safeParse({
        name: 'Mario Rossi',
        email: 'mario@test.it',
        company: 'Azienda',
        phone: '+39 02 1234567',
        subject: 'Richiesta preventivo',
        message: 'Vorrei un preventivo per un progetto.',
        privacy: true,
        website: '',
      })
      expect(result.success).toBe(true)
    })

    it('should reject honeypot filled', () => {
      const result = contactSchema.safeParse({
        name: 'Mario Rossi',
        email: 'mario@test.it',
        subject: 'Richiesta',
        message: 'Messaggio di prova',
        privacy: true,
        website: 'spam.com',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('bookingCreateSchema', () => {
    it('should accept appointment booking', () => {
      const result = bookingCreateSchema.safeParse({
        items: [
          {
            serviceSlug: 'chat-conoscitiva',
            slotId: 'slot-123',
            quantity: 1,
          },
        ],
        customerNote: 'Note opzionali',
      })
      expect(result.success).toBe(true)
    })

    it('should accept package booking with quantity', () => {
      const result = bookingCreateSchema.safeParse({
        items: [
          {
            serviceSlug: 'pacchetto-10-ore',
            quantity: 2,
          },
        ],
        customerNote: '',
      })
      expect(result.success).toBe(true)
    })
  })

  describe('slotCreateSchema', () => {
    it('should accept valid slot', () => {
      const result = slotCreateSchema.safeParse({
        date: '2026-12-01',
        startTime: '10:00',
        endTime: '10:30',
        repeatWeeks: 1,
        note: 'Test slot',
      })
      expect(result.success).toBe(true)
    })

    it('should accept past date format (validation happens in service layer)', () => {
      const result = slotCreateSchema.safeParse({
        date: '2020-01-01',
        startTime: '10:00',
        endTime: '10:30',
        repeatWeeks: 1,
      })
      expect(result.success).toBe(true)
    })
  })

  describe('companyProfileSchema', () => {
    it('should accept valid company data', () => {
      const result = companyProfileSchema.safeParse({
        companyName: 'Azienda SRL',
        vatNumber: '12345678901',
        taxCode: 'RSSMRA80A01H501U',
        billingEmail: 'admin@azienda.it',
        companyPhone: '+39 02 1234567',
        address: 'Via Roma 1',
        city: 'Milano',
        postalCode: '20100',
        country: 'IT',
        sdiCode: 'ABC1234',
        pec: 'azienda@pec.it',
      })
      expect(result.success).toBe(true)
    })

    it('should reject invalid VAT number', () => {
      const result = companyProfileSchema.safeParse({
        companyName: 'Azienda SRL',
        vatNumber: '123',
        taxCode: 'RSSMRA80A01H501U',
        billingEmail: 'admin@azienda.it',
        companyPhone: '+39 02 1234567',
        address: 'Via Roma 1',
        city: 'Milano',
        postalCode: '20100',
        country: 'IT',
        sdiCode: 'ABC1234',
        pec: 'azienda@pec.it',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('forgotPasswordSchema', () => {
    it('should accept valid email', () => {
      const result = forgotPasswordSchema.safeParse({
        email: 'test@test.it',
      })
      expect(result.success).toBe(true)
    })
  })

  describe('resetPasswordSchema', () => {
    it('should accept valid reset data', () => {
      const result = resetPasswordSchema.safeParse({
        token: 'a'.repeat(48),
        password: 'NewPassword123!',
        confirmPassword: 'NewPassword123!',
      })
      expect(result.success).toBe(true)
    })

    it('should reject mismatched passwords', () => {
      const result = resetPasswordSchema.safeParse({
        token: 'a'.repeat(48),
        password: 'NewPassword123!',
        confirmPassword: 'Different123!',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('verifyEmailSchema', () => {
    it('should accept valid token', () => {
      const result = verifyEmailSchema.safeParse({
        token: 'a'.repeat(64),
      })
      expect(result.success).toBe(true)
    })
  })

  describe('acceptInvitationSchema', () => {
    it('should accept valid invitation', () => {
      const result = acceptInvitationSchema.safeParse({
        token: 'a'.repeat(64),
        name: 'Mario Rossi',
        password: 'Test1234!',
        confirmPassword: 'Test1234!',
        privacy: true,
      })
      expect(result.success).toBe(true)
    })
  })
})
