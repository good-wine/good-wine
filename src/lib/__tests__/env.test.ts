import { describe, expect, it, vi } from 'vitest'

vi.mock('../env', async (importOriginal) => importOriginal<typeof import('../env')>())

import { parseEnvironment } from '../env'

const productionConfig: NodeJS.ProcessEnv = {
  NODE_ENV: 'production',
  SESSION_SECRET: 'production-session-secret-with-at-least-32-characters',
  ADMIN_PASSWORD: 'UniqueProductionSecret123!',
  NEXI_MODE: 'live',
  NEXI_API_KEY: 'test-api-key',
  NEXI_WEBHOOK_SECRET: 'test-webhook-secret',
}

describe('environment validation', () => {
  it('requires an administrator password in production', () => {
    expect(() => parseEnvironment({ ...productionConfig, ADMIN_PASSWORD: undefined })).toThrow(
      'ADMIN_PASSWORD è obbligatoria in produzione',
    )
  })

  it('rejects mock payments in production, including the former override', () => {
    expect(() =>
      parseEnvironment({
        ...productionConfig,
        NEXI_MODE: 'mock',
        NEXI_ALLOW_MOCK_IN_PRODUCTION: 'true',
      }),
    ).toThrow('NEXI_MODE=mock non è ammesso in produzione')
  })

  it('rejects demo seed data in production', () => {
    expect(() => parseEnvironment({ ...productionConfig, SEED_DEMO: 'true' })).toThrow(
      'SEED_DEMO non è ammesso in produzione',
    )
  })

  it('does not provide a default administrator password outside production', () => {
    expect(parseEnvironment({ NODE_ENV: 'test' }).ADMIN_PASSWORD).toBeUndefined()
  })
})
