import { afterEach, describe, expect, it, vi } from 'vitest'

const nodemailerMocks = vi.hoisted(() => ({
  createTransport: vi.fn(),
}))

vi.mock('nodemailer', () => ({
  default: { createTransport: nodemailerMocks.createTransport },
}))

import * as environment from '../env'
import { sendMail } from '../mail'

describe('SMTP transport security', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    nodemailerMocks.createTransport.mockReset()
  })

  it('requires STARTTLS and validates certificates for authenticated SMTP', async () => {
    const config = environment.env()
    const envSpy = vi.spyOn(environment, 'env').mockReturnValue({
      ...config,
      MAIL_MODE: 'smtp',
      SMTP_HOST: 'smtp.example.test',
      SMTP_PORT: 587,
      SMTP_SECURE: false,
      SMTP_USER: 'mailer',
      SMTP_PASS: 'secret',
    })
    nodemailerMocks.createTransport.mockReturnValue({
      sendMail: vi.fn().mockResolvedValue(undefined),
    })

    try {
      await sendMail({ to: 'recipient@example.test', subject: 'Test', text: 'Test' })
      expect(nodemailerMocks.createTransport).toHaveBeenCalledWith(
        expect.objectContaining({
          secure: false,
          requireTLS: true,
          tls: { rejectUnauthorized: true },
        }),
      )
    } finally {
      envSpy.mockRestore()
    }
  })

  it('reports failure instead of pretending to send in production console mode', async () => {
    const config = environment.env()
    const envSpy = vi.spyOn(environment, 'env').mockReturnValue({
      ...config,
      NODE_ENV: 'production',
      MAIL_MODE: 'console',
    })
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    try {
      const result = await sendMail({ to: 'recipient@example.test', subject: 'Test', text: 'Test' })
      expect(result.ok).toBe(false)
      expect(result.error).toContain('non configurato')
      expect(consoleError).toHaveBeenCalled()
    } finally {
      envSpy.mockRestore()
      consoleError.mockRestore()
    }
  })
})
