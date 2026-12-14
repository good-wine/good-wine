/** Dati pubblici del sito: verificare i riferimenti e l’informativa privacy prima del deploy. */
export const site = {
  name: 'Giuliano Buonvino',
  brand: 'Giuliano Buonvino',
  monogram: 'GB',
  role: 'Full Stack Developer',
  tagline: 'Sviluppo software e soluzioni digitali su misura, dall’analisi al rilascio.',
  description:
    'Giuliano Buonvino progetta e sviluppa software e soluzioni digitali per aziende e professionisti. Analisi, progettazione, sviluppo e rilascio, con perimetro e priorità condivisi, non limitati al solo ambito web.',
  // Email professionale del contatto
  email: 'info@e.goodwine.click',
  // Numero di telefono professionale
  phone: '',
  phoneDisplay: '',
  // Dati fiscali del titolare
  legalName: 'Giuliano Buonvino',
  vatNumber: '02818810398',
  taxCode: 'non applicabile',
  // Sede operativa, domicilio fiscale e PEC
  address: 'Via Misurina, 1',
  postalCode: '48015',
  city: 'Cervia (RA)',
  fiscalAddress: 'Via Bova 35, 48015 Cervia (RA)',
  country: 'Italia',
  pec: 'giulianobuonvino@spidmail.it',
  domain: 'https://www.goodwine.click',
  logo: '/icon.svg',
  ogImage: '/opengraph-image.png',
  socials: {
    github: 'https://github.com/good-wine',
    linkedin: 'https://www.linkedin.com/in/buonvino',
  },
  availability: {
    label: 'Disponibile per nuovi progetti',
    note: 'Risposta entro 1 giorno lavorativo',
  },
  booking: {
    cutoffHours: 24,
    timezone: 'Europe/Rome',
  },
  seo: {
    keywords: {
      it: [
        'full stack developer',
        'sviluppatore web freelance',
        'realizzazione applicazioni web',
        'consulenza sviluppo software',
        'dashboard prenotazioni',
        'Next.js',
        'TypeScript',
      ],
      en: [
        'full stack developer',
        'freelance web developer',
        'web application development',
        'software development consulting',
        'booking dashboard',
        'Next.js',
        'TypeScript',
      ],
    },
  },
} as const

export type SiteConfig = typeof site

export function hasPlaceholderVat() {
  return /^0+$/.test(site.vatNumber)
}

export function hasPlaceholderPhone() {
  const phone = String(site.phone).replace(/\s/g, '')
  return phone.length === 0 || /^\+390+$/.test(phone)
}

export function hasPlaceholderTaxCode() {
  return /^0+$/.test(site.taxCode)
}

export function hasPublicTaxCode() {
  return Boolean(site.taxCode && !/^0+$|^non applicabile$/i.test(site.taxCode.trim()))
}

export function hasPlaceholderPec() {
  return !site.pec || /@example\./i.test(site.pec)
}
