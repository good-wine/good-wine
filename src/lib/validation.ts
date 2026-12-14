import { z } from 'zod'

const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Si prega di indicare l’indirizzo di posta elettronica.')
  .email('L’indirizzo di posta elettronica specificato non è valido.')
  .max(254)

const name = z
  .string()
  .trim()
  .min(2, 'Il campo deve contenere almeno due caratteri.')
  .max(80, 'Numero massimo consentito: ottanta caratteri.')

const password = z
  .string()
  .min(8, 'La password deve essere composta da almeno otto caratteri.')
  .max(128, 'La password supera la lunghezza massima consentita.')
  .regex(/[A-Za-z]/, 'La password deve contenere almeno una lettera.')
  .regex(/\d/, 'La password deve contenere almeno un carattere numerico.')

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => (value ? value : undefined))

const phone = z
  .string()
  .trim()
  .max(30)
  .optional()
  .transform((value) => (value ? value : undefined))

const companyFields = {
  companyName: z.string().trim().min(2, 'Si prega di indicare la ragione sociale.').max(160),
  vatNumber: z
    .string()
    .trim()
    .regex(/^\d{11}$/, 'La partita IVA deve essere composta da undici cifre.'),
  taxCode: optionalText(16),
  billingEmail: email,
  companyPhone: phone,
  address: z.string().trim().min(3, 'Si prega di indicare l’indirizzo.').max(160),
  city: z.string().trim().min(2, 'Si prega di indicare la città.').max(80),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/, 'Il codice di avviamento postale deve essere composto da cinque cifre.'),
  country: z.string().trim().min(2).max(80).default('IT'),
  sdiCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9]{7}$/, 'Il codice SDI deve essere composto da sette caratteri.')
    .optional()
    .or(z.literal('').transform(() => undefined)),
  pec: z
    .string()
    .trim()
    .email('Si prega di indicare un indirizzo di posta elettronica certificata valido.')
    .optional()
    .or(z.literal('').transform(() => undefined)),
}

export const registerSchema = z
  .object({
    name,
    email,
    password,
    confirmPassword: z.string(),
    accountType: z.enum(['private', 'business']),
    companyName: z.string().trim().optional(),
    vatNumber: z.string().trim().optional(),
    taxCode: optionalText(16),
    billingEmail: z.string().trim().optional(),
    companyPhone: phone,
    address: z.string().trim().optional(),
    city: z.string().trim().optional(),
    postalCode: z.string().trim().optional(),
    country: z.string().trim().optional(),
    sdiCode: optionalText(7),
    pec: z.string().trim().optional(),
    privacy: z.literal(true, { error: 'È necessario accettare l’informativa sulla privacy.' }),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: 'Le password inserite non coincidono.',
      })
    }
    if (data.accountType === 'business') {
      const required: Array<[keyof typeof companyFields, string]> = [
        ['companyName', 'Si prega di indicare la ragione sociale.'],
        ['vatNumber', 'Si prega di indicare la partita IVA.'],
        ['billingEmail', 'Si prega di indicare l’indirizzo email per la fatturazione.'],
        ['address', 'Si prega di indicare l’indirizzo.'],
        ['city', 'Si prega di indicare la città.'],
        ['postalCode', 'Si prega di indicare il codice di avviamento postale.'],
      ]
      for (const [field, message] of required) {
        if (!data[field]) {
          ctx.addIssue({ code: 'custom', path: [field], message })
        }
      }
      if (data.vatNumber && !/^\d{11}$/.test(data.vatNumber)) {
        ctx.addIssue({
          code: 'custom',
          path: ['vatNumber'],
          message: 'La partita IVA deve essere composta da undici cifre.',
        })
      }
      if (data.billingEmail && !z.string().email().safeParse(data.billingEmail).success) {
        ctx.addIssue({
          code: 'custom',
          path: ['billingEmail'],
          message: 'L’indirizzo di posta elettronica specificato non è valido.',
        })
      }
      if (data.postalCode && !/^\d{5}$/.test(data.postalCode)) {
        ctx.addIssue({
          code: 'custom',
          path: ['postalCode'],
          message: 'Il codice di avviamento postale deve essere composto da cinque cifre.',
        })
      }
      if (data.sdiCode && !/^[A-Za-z0-9]{7}$/.test(data.sdiCode)) {
        ctx.addIssue({
          code: 'custom',
          path: ['sdiCode'],
          message: 'Il codice SDI deve essere composto da sette caratteri.',
        })
      }
      if (data.pec && !z.string().email().safeParse(data.pec).success) {
        ctx.addIssue({
          code: 'custom',
          path: ['pec'],
          message: 'Si prega di indicare un indirizzo di posta elettronica certificata valido.',
        })
      }
    }
  })

export type RegisterInput = z.infer<typeof registerSchema>

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Si prega di inserire la password.').max(128),
})

export const forgotPasswordSchema = z.object({ email })

export const resetPasswordSchema = z
  .object({
    token: z.string().min(20, 'Il link specificato non è valido.'),
    password,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Le password inserite non coincidono.',
  })

export const acceptInvitationSchema = z
  .object({
    token: z.string().min(20, 'L’invito specificato non è valido.'),
    name,
    password,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Le password inserite non coincidono.',
  })

export type AcceptInvitationInput = z.infer<typeof acceptInvitationSchema>

export const profileSchema = z.object({ name })

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Si prega di inserire la password attuale.'),
    password,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Le password inserite non coincidono.',
  })

export const companyProfileSchema = z.object(companyFields)
export type CompanyProfileInput = z.infer<typeof companyProfileSchema>

export const invitationSchema = z.object({
  email,
  role: z.enum(['member', 'owner']).default('member'),
})
export type InvitationInput = z.infer<typeof invitationSchema>

export const contactSchema = z.object({
  name,
  email,
  company: optionalText(120),
  phone,
  subject: z.string().trim().min(3, 'Si prega di indicare un oggetto.').max(160),
  message: z
    .string()
    .trim()
    .min(20, 'Si prega di descrivere la richiesta utilizzando almeno venti caratteri.')
    .max(4000, 'Numero massimo consentito: quattromila caratteri.'),
  privacy: z.literal(true, { error: 'È necessario accettare l’informativa sulla privacy.' }),
  website: z.string().max(0).optional(),
})

export type ContactInput = z.infer<typeof contactSchema>
export type ContactFormValues = Omit<z.input<typeof contactSchema>, 'privacy'> & {
  privacy: boolean
}

export const bookingCreateSchema = z.object({
  items: z
    .array(
      z.object({
        serviceSlug: z.string().min(2).max(80),
        quantity: z.number().int().min(1).max(99).default(1),
        slotId: z.string().min(1).optional(),
      }),
    )
    .min(1, 'Si prega di selezionare almeno un servizio.')
    .max(6, 'È possibile selezionare al massimo sei servizi.'),
  customerNote: z
    .string()
    .trim()
    .max(2000, 'Numero massimo consentito: duemila caratteri.')
    .optional(),
})

export type BookingCreateInput = z.infer<typeof bookingCreateSchema>

export const bookingUpdateSchema = z
  .object({
    customerNote: z.string().trim().max(2000).optional(),
    reschedule: z
      .array(
        z.object({
          itemId: z.string().min(1),
          slotId: z.string().min(1),
        }),
      )
      .max(6)
      .optional(),
  })
  .refine((data) => data.customerNote !== undefined || (data.reschedule?.length ?? 0) > 0, {
    message: 'Non sono state indicate modifiche.',
  })

export type BookingUpdateInput = z.infer<typeof bookingUpdateSchema>

export const slotCreateSchema = z
  .object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Si prega di selezionare una data valida.'),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Si prega di inserire un orario valido.'),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Si prega di inserire un orario valido.'),
    repeatWeeks: z.number().int().min(1).max(12).default(1),
    note: optionalText(200),
  })
  .refine((data) => data.endTime > data.startTime, {
    path: ['endTime'],
    message: 'L’orario di termine deve essere successivo all’orario di inizio.',
  })

export type SlotCreateInput = z.infer<typeof slotCreateSchema>

export const slotUpdateSchema = z.object({
  status: z.enum(['open', 'blocked']).optional(),
  note: z.string().trim().max(200).optional(),
})

export const adminBookingActionSchema = z.object({
  action: z.enum(['confirm', 'cancel', 'complete', 'mark_paid', 'mark_refunded']),
  adminNote: z.string().trim().max(2000).optional(),
})

export const companyReviewSchema = z
  .object({
    action: z.enum(['approve', 'reject']),
    reason: z.string().trim().max(500).optional(),
  })
  .refine((data) => data.action !== 'reject' || (data.reason?.length ?? 0) >= 5, {
    path: ['reason'],
    message: 'Si prega di indicare una motivazione (almeno cinque caratteri).',
  })

export const contactStatusSchema = z.object({
  status: z.enum(['new', 'read', 'archived']),
})

export const verifyEmailSchema = z.object({
  token: z.string().min(20, 'Il link specificato non è valido.'),
})

export const createConversationSchema = z.object({
  subject: z.string().trim().min(3, 'Si prega di indicare un oggetto.').max(160),
  body: z.string().trim().min(5, 'Si prega di scrivere almeno cinque caratteri.').max(4000),
})

export type CreateConversationInput = z.infer<typeof createConversationSchema>

export const sendMessageSchema = z.object({
  body: z.string().trim().min(1, 'Si prega di scrivere un messaggio.').max(4000),
})

export type SendMessageInput = z.infer<typeof sendMessageSchema>

export const mfaCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'Il codice deve essere composto da sei cifre.')

export const mfaVerifySchema = z.object({
  code: mfaCodeSchema,
})

export const mfaLoginVerifySchema = z.object({
  code: mfaCodeSchema,
  challengeToken: z.string().min(1, 'Token di sfida mancante.'),
})

export type MfaVerifyInput = z.infer<typeof mfaVerifySchema>
export type MfaLoginVerifyInput = z.infer<typeof mfaLoginVerifySchema>
