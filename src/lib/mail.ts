import nodemailer, { type Transporter } from 'nodemailer'
import { env } from './env'

export type MailInput = {
  to: string
  subject: string
  text: string
  html?: string
  replyTo?: string
}

let transporter: Transporter | undefined

function getTransporter(): Transporter {
  if (!transporter) {
    const config = env()
    const secure = config.SMTP_SECURE === true || config.SMTP_PORT === 465
    transporter = nodemailer.createTransport({
      host: config.SMTP_HOST,
      port: config.SMTP_PORT,
      secure,
      requireTLS: !secure,
      tls: { rejectUnauthorized: true },
      auth:
        config.SMTP_USER && config.SMTP_PASS
          ? { user: config.SMTP_USER, pass: config.SMTP_PASS }
          : undefined,
    })
  }
  return transporter
}

/**
 * Invia un'email. Non lancia eccezioni: i fallimenti vengono registrati e
 * restituiti al chiamante, così un problema SMTP non blocca la prenotazione.
 */
export async function sendMail(input: MailInput): Promise<{ ok: boolean; error?: string }> {
  const config = env()

  if (config.MAIL_MODE === 'console') {
    if (config.NODE_ENV === 'production') {
      console.error(
        `[mail] MAIL_MODE=console in produzione: email a ${input.to} non inviata. Configura SMTP_HOST/SMTP_USER/SMTP_PASS e MAIL_MODE=smtp.`,
      )
      return { ok: false, error: 'Trasporto email non configurato in produzione.' }
    }
    console.info(`\n[mail] A: ${input.to}\nOggetto: ${input.subject}\n${input.text}\n`)
    return { ok: true }
  }

  try {
    await getTransporter().sendMail({
      from: config.MAIL_FROM,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
      replyTo: input.replyTo,
    })
    return { ok: true }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Errore sconosciuto'
    console.error(`[mail] invio a ${input.to} fallito: ${message}`)
    return { ok: false, error: message }
  }
}
