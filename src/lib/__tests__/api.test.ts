import { afterEach, describe, expect, it, vi } from 'vitest'
import * as environment from '../env'
import { assertSameOrigin } from '../api'

function requestWithOrigin(url: string, origin: string, headers?: Record<string, string>) {
  return new Request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin, ...headers },
  })
}

describe('assertSameOrigin', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('accetta la richiesta same-origin sull’host effettivo anche se diverso da APP_URL', () => {
    vi.spyOn(environment, 'env').mockReturnValue({
      ...environment.env(),
      NODE_ENV: 'production',
      APP_URL: 'https://www.goodwine.click',
    })

    expect(() =>
      assertSameOrigin(
        requestWithOrigin(
          'https://good-wine-nine.vercel.app/api/auth/login',
          'https://good-wine-nine.vercel.app',
        ),
      ),
    ).not.toThrow()
  })

  it('usa gli header inoltrati per riconoscere l’host pubblico', () => {
    vi.spyOn(environment, 'env').mockReturnValue({
      ...environment.env(),
      NODE_ENV: 'production',
      APP_URL: 'https://www.goodwine.click',
    })

    expect(() =>
      assertSameOrigin(
        requestWithOrigin(
          'http://127.0.0.1:3200/api/auth/login',
          'https://good-wine-nine.vercel.app',
          {
            Host: '127.0.0.1:3200',
            'x-forwarded-host': 'good-wine-nine.vercel.app',
            'x-forwarded-proto': 'https',
          },
        ),
      ),
    ).not.toThrow()
  })

  it('rifiuta origini cross-site', () => {
    vi.spyOn(environment, 'env').mockReturnValue({
      ...environment.env(),
      NODE_ENV: 'production',
      APP_URL: 'https://www.goodwine.click',
    })

    expect(() =>
      assertSameOrigin(
        requestWithOrigin(
          'https://good-wine-nine.vercel.app/api/auth/login',
          'https://evil.example',
        ),
      ),
    ).toThrow('Origine della richiesta non consentita.')
  })
})
