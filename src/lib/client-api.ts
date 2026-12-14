export type ApiFailure = {
  ok: false
  message: string
  fields?: Record<string, string[]>
  status: number
}

export type ApiSuccess<T> = { ok: true; data: T }

export async function postJson<T>(
  url: string,
  body: unknown,
  method: 'POST' | 'PATCH' | 'DELETE' = 'POST',
): Promise<ApiSuccess<T> | ApiFailure> {
  try {
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = (await response.json().catch(() => ({}))) as {
      error?: { message?: string; fields?: Record<string, string[]> }
    } & T
    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        message: data.error?.message ?? 'Operazione non riuscita. Riprova.',
        fields: data.error?.fields,
      }
    }
    return { ok: true, data }
  } catch {
    return {
      ok: false,
      status: 0,
      message: 'Connessione non disponibile. Controlla la rete e riprova.',
    }
  }
}
