import { site } from '@/config/site'
import { formatCurrency } from './format'

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function layout(options: {
  title: string
  intro: string
  body: string
  cta?: { label: string; url: string }
  footer?: string
}): string {
  const cta = options.cta
    ? `<p style="margin:28px 0 8px"><a href="${escapeHtml(options.cta.url)}" style="display:inline-block;background:#6B2D3C;color:#FAF7F2;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:600">${escapeHtml(options.cta.label)}</a></p>
       <p style="font-size:12px;color:#5C5854;margin:8px 0 0;word-break:break-all">Se il pulsante non funziona, copia questo link: ${escapeHtml(options.cta.url)}</p>`
    : ''
  return `<!doctype html>
<html lang="it">
  <body style="margin:0;padding:24px;background:#FAF7F2;color:#1A1918;font-family:Arial,Helvetica,sans-serif;line-height:1.6">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid rgba(107,45,60,.15);border-radius:12px;overflow:hidden">
      <tr><td style="background:#6B2D3C;color:#FAF7F2;padding:20px 28px;font-size:18px;font-weight:700">${escapeHtml(site.name)} <span style="font-weight:400;font-size:13px;opacity:.85">· ${escapeHtml(site.role)}</span></td></tr>
      <tr><td style="padding:28px">
        <h1 style="font-size:22px;line-height:1.3;margin:0 0 16px;color:#4A1F2A">${escapeHtml(options.title)}</h1>
        <p style="margin:0 0 12px">${escapeHtml(options.intro)}</p>
        ${options.body}
        ${cta}
      </td></tr>
      <tr><td style="padding:18px 28px;background:#F0EBE3;color:#5C5854;font-size:12px">
        ${options.footer ?? `Email automatica inviata da ${escapeHtml(site.domain)}.`}
        <br />${escapeHtml(site.legalName)} · P. IVA ${escapeHtml(site.vatNumber)} · ${escapeHtml(site.email)}
      </td></tr>
    </table>
  </body>
</html>`
}

export function verificationEmail(name: string, url: string) {
  return {
    subject: 'Conferma il tuo indirizzo email',
    text: `Ciao ${name},\n\nconferma il tuo indirizzo email aprendo questo link (valido 24 ore):\n${url}\n\nSe non hai creato tu un account, ignora questa email.`,
    html: layout({
      title: 'Conferma il tuo indirizzo email',
      intro: `Ciao ${name}, per attivare l’account conferma il tuo indirizzo email. Il link è valido 24 ore.`,
      body: '<p style="margin:0;color:#5C5854">Se non hai creato tu un account, puoi ignorare questa email.</p>',
      cta: { label: 'Conferma email', url },
    }),
  }
}

export function passwordResetEmail(name: string, url: string) {
  return {
    subject: 'Reimposta la tua password',
    text: `Ciao ${name},\n\nhai richiesto di reimpostare la password. Apri questo link (valido 60 minuti):\n${url}\n\nSe non hai fatto tu la richiesta, ignora questa email.`,
    html: layout({
      title: 'Reimposta la tua password',
      intro: `Ciao ${name}, abbiamo ricevuto una richiesta di reimpostazione della password. Il link è valido 60 minuti.`,
      body: '<p style="margin:0;color:#5C5854">Se non hai fatto tu la richiesta, ignora questa email: la password attuale resta valida.</p>',
      cta: { label: 'Scegli una nuova password', url },
    }),
  }
}

export function invitationEmail(options: {
  email: string
  companyName: string
  inviterName: string
  url: string
}) {
  return {
    subject: `Invito a ${options.companyName} su ${site.name}`,
    text: `Ciao,\n\n${options.inviterName} ti ha invitato a entrare nell’account aziendale di ${options.companyName}. Attiva il tuo accesso (link valido 7 giorni):\n${options.url}\n\nSe l’invito non ti riguarda, ignora questa email.`,
    html: layout({
      title: `Invito a ${options.companyName}`,
      intro: `${options.inviterName} ti ha invitato a entrare nell’account aziendale di ${options.companyName}.`,
      body: '<p style="margin:0;color:#5C5854">Il link è valido 7 giorni e può essere usato una sola volta.</p>',
      cta: { label: 'Attiva il tuo account', url: options.url },
    }),
  }
}

export function companyApprovedEmail(companyName: string) {
  return {
    subject: 'Account aziendale approvato',
    text: `Buone notizie: l’account aziendale ${companyName} è stato approvato. Da ora puoi prenotare con le condizioni B2B e invitare i tuoi colleghi dalla sezione Azienda.`,
    html: layout({
      title: 'Account aziendale approvato',
      intro: `L’account aziendale ${companyName} è stato approvato. Da ora puoi prenotare con le condizioni B2B e invitare i tuoi colleghi.`,
      body: '',
      cta: { label: 'Vai alla dashboard', url: `${site.domain}/dashboard/azienda` },
    }),
  }
}

export function companyRejectedEmail(companyName: string, reason: string) {
  return {
    subject: 'Richiesta account aziendale non approvata',
    text: `La richiesta per l’account aziendale ${companyName} non è stata approvata.\n\nMotivazione: ${reason}\n\nPuoi rispondere a questa email per chiarimenti.`,
    html: layout({
      title: 'Richiesta account aziendale non approvata',
      intro: `La richiesta per l’account aziendale ${companyName} non è stata approvata.`,
      body: `<p style="margin:0;color:#5C5854"><strong>Motivazione:</strong> ${escapeHtml(reason)}</p>`,
    }),
  }
}

export function newBookingAdminEmail(options: {
  reference: string
  customerName: string
  customerEmail: string
  companyName?: string | null
  totalCents: number
  paymentDueCents: number
  items: { name: string; quantity: number; totalCents: number }[]
  scheduled?: string | null
  note?: string | null
}) {
  const rows = options.items
    .map(
      (item) =>
        `<tr><td style="padding:6px 0;border-bottom:1px solid #E8E5E0">${escapeHtml(item.name)}${item.quantity > 1 ? ` × ${item.quantity}` : ''}</td><td style="padding:6px 0;border-bottom:1px solid #E8E5E0;text-align:right">${formatCurrency(item.totalCents)}</td></tr>`,
    )
    .join('')
  return {
    subject: `Nuova prenotazione ${options.reference}`,
    text: `Nuova prenotazione ${options.reference} da ${options.customerName} (${options.customerEmail}).\nTotale: ${formatCurrency(options.totalCents)}\nDa pagare online: ${formatCurrency(options.paymentDueCents)}\n${options.scheduled ? `Appuntamento: ${options.scheduled}\n` : ''}${options.note ? `Nota: ${options.note}` : ''}`,
    html: layout({
      title: `Nuova prenotazione ${options.reference}`,
      intro: `${options.customerName} (${options.customerEmail})${options.companyName ? ` · ${options.companyName}` : ''} ha inviato una prenotazione.`,
      body: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:12px 0">${rows}</table>
        <p style="margin:4px 0"><strong>Totale:</strong> ${formatCurrency(options.totalCents)}</p>
        <p style="margin:4px 0"><strong>Da pagare online:</strong> ${formatCurrency(options.paymentDueCents)}</p>
        ${options.scheduled ? `<p style="margin:4px 0"><strong>Appuntamento:</strong> ${escapeHtml(options.scheduled)}</p>` : ''}
        ${options.note ? `<p style="margin:12px 0 0;color:#5C5854"><strong>Nota del cliente:</strong><br />${escapeHtml(options.note)}</p>` : ''}`,
      cta: { label: 'Apri nel pannello admin', url: `${site.domain}/admin/prenotazioni` },
    }),
  }
}

export function bookingConfirmedEmail(options: {
  name: string
  reference: string
  scheduled?: string | null
  totalCents: number
  paymentStatus: string
}) {
  return {
    subject: `Prenotazione ${options.reference} confermata`,
    text: `Ciao ${options.name},\n\nla prenotazione ${options.reference} è stata confermata.${options.scheduled ? `\nAppuntamento: ${options.scheduled}` : ''}\nTotale: ${formatCurrency(options.totalCents)}\nStato pagamento: ${options.paymentStatus}\n\nA presto!`,
    html: layout({
      title: 'Prenotazione confermata',
      intro: `Ciao ${options.name}, la prenotazione ${options.reference} è stata confermata.`,
      body: `${options.scheduled ? `<p style="margin:4px 0"><strong>Appuntamento:</strong> ${escapeHtml(options.scheduled)}</p>` : ''}
        <p style="margin:4px 0"><strong>Totale:</strong> ${formatCurrency(options.totalCents)}</p>
        <p style="margin:4px 0"><strong>Stato pagamento:</strong> ${escapeHtml(options.paymentStatus)}</p>`,
      cta: { label: 'Vedi la prenotazione', url: `${site.domain}/dashboard/prenotazioni` },
    }),
  }
}

export function bookingCancelledEmail(options: {
  name: string
  reference: string
  byAdmin: boolean
}) {
  return {
    subject: `Prenotazione ${options.reference} annullata`,
    text: `Ciao ${options.name},\n\nla prenotazione ${options.reference} è stata annullata${options.byAdmin ? ' da Giuliano' : ''}. Per qualsiasi dubbio rispondi a questa email.`,
    html: layout({
      title: 'Prenotazione annullata',
      intro: `Ciao ${options.name}, la prenotazione ${options.reference} è stata annullata${options.byAdmin ? ' da Giuliano' : ''}.`,
      body: '<p style="margin:0;color:#5C5854">Se hai già effettuato un pagamento, il rimborso viene gestito manualmente e riceverai un aggiornamento.</p>',
    }),
  }
}

export function contactNotificationEmail(options: {
  name: string
  email: string
  company?: string | null
  phone?: string | null
  subject: string
  message: string
}) {
  return {
    subject: `Nuovo messaggio dal sito: ${options.subject}`,
    text: `Da: ${options.name} <${options.email}>\nAzienda: ${options.company ?? '—'}\nTelefono: ${options.phone ?? '—'}\n\n${options.message}`,
    html: layout({
      title: 'Nuovo messaggio dal sito',
      intro: `${options.name} ha inviato un messaggio dal modulo di contatto.`,
      body: `<p style="margin:4px 0"><strong>Email:</strong> ${escapeHtml(options.email)}</p>
        ${options.company ? `<p style="margin:4px 0"><strong>Azienda:</strong> ${escapeHtml(options.company)}</p>` : ''}
        ${options.phone ? `<p style="margin:4px 0"><strong>Telefono:</strong> ${escapeHtml(options.phone)}</p>` : ''}
        <p style="margin:16px 0 0;white-space:pre-wrap">${escapeHtml(options.message)}</p>`,
    }),
    replyTo: options.email,
  }
}
