import { createHmac } from 'node:crypto'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as environment from '../../env'
import { createNexiSession, getNexiPaymentDetails, verifyNexiWebhook } from '../nexi'

const baseInput = {
  transId: 'TXN-1',
  amountCents: 12200,
  description: 'Prenotazione TEST',
  merchantReference: 'TEST-1',
  customer: {
    email: 'cliente@example.test',
    firstName: 'Mario',
    lastName: 'Rossi',
    customerType: 'INDIVIDUAL' as const,
  },
  items: [
    {
      name: 'Audit tecnico',
      quantity: 1,
      unitPriceCents: 12200,
      totalCents: 12200,
    },
  ],
  returnUrl: 'https://www.goodwine.click/pagamento/ritorno',
  cancelUrl: 'https://www.goodwine.click/pagamento/annullato',
  webhookUrl: 'https://www.goodwine.click/api/payments/webhook',
  idempotencyKey: 'idem-1',
}

function liveConfig() {
  return {
    ...environment.env(),
    NODE_ENV: 'production' as const,
    APP_URL: 'https://www.goodwine.click',
    NEXI_MODE: 'live' as const,
    NEXI_API_KEY: 'REPLACE_WITH_NEXI_API_KEY',
    NEXI_WEBHOOK_SECRET: 'REPLACE_WITH_NEXI_WEBHOOK_SECRET',
    NEXI_BASE_URL: 'https://test.paygate.nexigroup.com',
  }
}

describe('Nexi live configuration guards', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('rifiuta la creazione della sessione senza chiamare la rete se la configurazione live non è reale', async () => {
    vi.spyOn(environment, 'env').mockReturnValue(liveConfig())
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    await expect(createNexiSession(baseInput)).rejects.toMatchObject({
      code: 'NEXI_NOT_CONFIGURED',
      status: 503,
    })
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(consoleError).toHaveBeenCalledWith(
      expect.stringContaining('configurazione live incompleta'),
    )
  })

  it('salta la verifica dei dettagli pagamento con configurazione live incompleta', async () => {
    vi.spyOn(environment, 'env').mockReturnValue(liveConfig())
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    await expect(getNexiPaymentDetails('pay_123')).resolves.toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(consoleError).toHaveBeenCalled()
  })

  it('accetta solo credenziali reali in produzione', async () => {
    vi.spyOn(environment, 'env').mockReturnValue({
      ...liveConfig(),
      NEXI_API_KEY: 'real-api-key',
      NEXI_WEBHOOK_SECRET: 'real-webhook-secret',
      NEXI_BASE_URL: 'https://api.nexi.example',
    })
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          payId: 'pay_123',
          _links: { redirect: { href: 'https://pay.nexi.example' } },
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        },
      ),
    )

    const result = await createNexiSession(baseInput)
    expect(result.payId).toBe('pay_123')
    expect(fetchSpy).toHaveBeenCalledOnce()
  })

  it('rifiuta un webhook firmato quando il secret è un placeholder', () => {
    vi.spyOn(environment, 'env').mockReturnValue(liveConfig())
    const timestamp = String(Math.floor(Date.now() / 1000))
    const rawBody = JSON.stringify({ payId: 'pay_123' })
    const signature = createHmac('sha256', 'REPLACE_WITH_NEXI_WEBHOOK_SECRET')
      .update(`${timestamp}.${rawBody}`)
      .digest('hex')

    const verification = verifyNexiWebhook(
      rawBody,
      new Headers({
        'x-paygate-signature-version': 'v1',
        'x-paygate-timestamp': timestamp,
        'x-paygate-signature': `v1=${signature}`,
      }),
    )

    expect(verification).toEqual({
      mode: 'enhanced',
      valid: false,
      reason: 'Webhook secret non configurato.',
    })
  })
})
