import { headers } from 'next/headers'

/**
 * Recupera il nonce CSP generato dal proxy per la richiesta corrente.
 * Va usato nei Server Component per autorizzare script inline o tag script
 * che devono restare leggibili nell'HTML iniziale (JSON-LD, analytics, ecc.).
 */
export async function getNonce(): Promise<string | undefined> {
  const requestHeaders = await headers()
  return requestHeaders.get('x-nonce') ?? undefined
}
