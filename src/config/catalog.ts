import { services as servicesIt, getService as getServiceIt, priceFor as priceForIt, VAT_RATE as VAT_RATE_IT, type Service, type ServiceKind } from './catalog.it'
import { services as servicesEn, getService as getServiceEn, priceFor as priceForEn, VAT_RATE as VAT_RATE_EN } from './catalog.en'

export const VAT_RATE = VAT_RATE_IT

export type { Service, ServiceKind }

export function getServices(locale: 'it' | 'en'): Service[] {
  return locale === 'en' ? servicesEn : servicesIt
}

export function getService(slug: string, locale: 'it' | 'en' = 'it'): Service | undefined {
  return getServices(locale).find((service) => service.slug === slug)
}

export function priceFor(service: Service, accountType: 'b2c' | 'b2b'): number {
  if (accountType === 'b2b' && service.b2bPriceCents !== undefined) {
    return service.b2bPriceCents
  }
  return service.priceCents
}

export function formatPrice(cents: number, locale: 'it' | 'en' = 'it'): string {
  if (locale === 'en') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    }).format(cents / 100)
  }
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100)
}

export function quantityLabel(service: Service, quantity: number, locale: 'it' | 'en' = 'it'): string {
  if (service.kind === 'appointment') return service.name
  const unit = service.unitLabel ?? (locale === 'en' ? 'unit' : 'unità')
  const plural = quantity === 1 ? unit : unit.endsWith('a') ? `${unit.slice(0, -1)}e` : `${unit}i`
  return `${quantity} ${plural}`
}

export { isAppointment } from './catalog.it'