import { checkBotId } from 'botid/server'

// Route API che modificano stato e devono essere protette dai bot.
// Il client-side (<BotIdClient>) deve contenere le stesse voci:
// i botId header vengono inviati solo per queste route.
export const BOT_ID_PROTECTED_ROUTES: Array<{
  path: string
  method: string
}> = [
  // Auth pubbliche (più esposte a bot e spam)
  { path: '/api/auth/register', method: 'POST' },
  { path: '/api/auth/login', method: 'POST' },
  { path: '/api/auth/logout', method: 'POST' },
  { path: '/api/auth/forgot-password', method: 'POST' },
  { path: '/api/auth/reset-password', method: 'POST' },
  { path: '/api/auth/resend-verification', method: 'POST' },
  { path: '/api/auth/verify-email', method: 'POST' },
  { path: '/api/auth/accept-invitation', method: 'POST' },
  { path: '/api/auth/mfa/verify', method: 'POST' },

  // Contatti e prenotazioni (scrittura da utenti non ancora autenticati)
  { path: '/api/contact', method: 'POST' },
  { path: '/api/bookings', method: 'POST' },
  { path: '/api/bookings/*', method: 'PATCH' },
  { path: '/api/bookings/*', method: 'DELETE' },
  { path: '/api/bookings/*/pay', method: 'POST' },

  // Profilo utente (scrittura autenticata)
  { path: '/api/profile', method: 'PATCH' },
  { path: '/api/profile', method: 'DELETE' },
  { path: '/api/profile/password', method: 'POST' },
  { path: '/api/profile/mfa/*', method: 'POST' },

  // Chat
  { path: '/api/chat/conversations', method: 'POST' },
  { path: '/api/chat/conversations/*/messages', method: 'POST' },
]

function matchRoute(pathname: string, pattern: string): boolean {
  // Converte un pattern tipo /api/bookings/* in una regex
  const regexPattern = pattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '[^/]+')
  return new RegExp(`^${regexPattern}$`).test(pathname)
}

export function isProtectedRoute(request: Request): boolean {
  const { pathname } = new URL(request.url)
  const method = request.method.toUpperCase()
  return BOT_ID_PROTECTED_ROUTES.some(
    (rule) => rule.method === method && matchRoute(pathname, rule.path),
  )
}

export async function assertBotId(request: Request): Promise<void> {
  if (!isProtectedRoute(request)) return

  const verification = await checkBotId()
  if (verification.isBot) {
    const { AppError } = await import('@/lib/errors')
    throw new AppError('BOT_DETECTED', 'Accesso negato.', 403)
  }
}
