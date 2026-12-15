'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useT } from '@/i18n/TProvider'
import { localizedPath } from '@/i18n/routing'

export function LogoutButton() {
  const router = useRouter()
  const { locale, t } = useT()
  const [pending, setPending] = useState(false)

  async function logout() {
    setPending(true)
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' })
      if (!response.ok) throw new Error(t('portal', 'logout-fallito'))
      router.push(localizedPath(locale, '/accedi'))
      router.refresh()
    } catch {
      setPending(false)
    }
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={pending}
      className="min-h-10 rounded-lg border border-border px-3 text-sm font-medium hover:bg-muted disabled:opacity-60"
    >
      {pending ? t('portal', 'uscita') : t('portal', 'esci')}
    </button>
  )
}
