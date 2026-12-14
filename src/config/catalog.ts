import { z } from 'zod'

export const VAT_RATE = 22

const baseService = {
  slug: z.string().min(2).max(80),
  name: z.string().min(2).max(120),
  shortDescription: z.string().min(10).max(220),
  description: z.string().min(20),
  kind: z.enum(['appointment', 'hourly', 'project', 'package']),
  priceCents: z.number().int().min(0),
  b2bPriceCents: z.number().int().min(0).optional(),
  requiresPayment: z.boolean(),
  featured: z.boolean().default(false),
  deliverables: z.array(z.string().min(3)).max(8).default([]),
  durationMinutes: z.number().int().min(15).max(480).optional(),
  unitLabel: z.string().min(1).max(40).optional(),
  minQuantity: z.number().int().min(1).default(1),
  maxQuantity: z.number().int().min(1).default(1),
  quantityStep: z.number().int().min(1).default(1),
  atecoCode: z.string().optional(),
}

export const serviceSchema = z.object(baseService).superRefine((service, ctx) => {
  if (service.kind === 'appointment' && !service.durationMinutes) {
    ctx.addIssue({
      code: 'custom',
      path: ['durationMinutes'],
      message: 'La durata è obbligatoria per gli appuntamenti.',
    })
  }
  if (service.kind !== 'appointment' && !service.unitLabel) {
    ctx.addIssue({
      code: 'custom',
      path: ['unitLabel'],
      message: 'L’unità è obbligatoria per pacchetti e servizi a ore.',
    })
  }
  if (service.maxQuantity < service.minQuantity) {
    ctx.addIssue({
      code: 'custom',
      path: ['maxQuantity'],
      message: 'La quantità massima non può essere inferiore alla minima.',
    })
  }
})

export type Service = z.infer<typeof serviceSchema>
export type ServiceKind = Service['kind']

export const services: Service[] = serviceSchema.array().parse([
  {
    slug: 'chat-conoscitiva',
    name: 'Chat conoscitiva',
    shortDescription:
      'Trenta minuti per conoscerci, capire l’esigenza e valutare insieme se posso aiutarti.',
    description:
      'Una videochiamata senza impegno per inquadrare il progetto, chiarire obiettivi e vincoli e capire quale sia il percorso più sensato. Al termine ricevi una sintesi con i prossimi passi.',
    kind: 'appointment',
    durationMinutes: 30,
    priceCents: 0,
    requiresPayment: false,
    featured: true,
    deliverables: ['Analisi iniziale dell’esigenza', 'Indicazioni sui prossimi passi'],
  },
  {
    slug: 'consulenza-tecnica',
    name: 'Consulenza tecnica',
    shortDescription:
      'Un’ora di consulenza mirata su architettura, performance, integrazioni o scelte di stack.',
    description:
      'Una sessione individuale per risolvere un dubbio tecnico o prendere una decisione informata: architettura, database, API, performance, sicurezza, scelta delle tecnologie. Include una nota scritta con le conclusioni.',
    kind: 'appointment',
    durationMinutes: 60,
    priceCents: 12000,
    b2bPriceCents: 11000,
    requiresPayment: false,
    featured: true,
    deliverables: ['Sessione registrata (se richiesto)', 'Nota di sintesi con raccomandazioni'],
    atecoCode: '622010',
  },
  {
    slug: 'sviluppo-a-ore',
    name: 'Sviluppo a ore',
    shortDescription:
      'Ore di sviluppo full stack da utilizzare su attività concordate, con rendicontazione trasparente.',
    description:
      'Un monte ore acquistabile in anticipo per evolutive, correzioni, integrazioni o nuove funzionalità. Ogni attività viene concordata e rendicontata; il monte ore non utilizzato resta valido per 6 mesi.',
    kind: 'hourly',
    unitLabel: 'ora',
    minQuantity: 5,
    maxQuantity: 80,
    quantityStep: 1,
    priceCents: 7000,
    b2bPriceCents: 6200,
    requiresPayment: true,
    featured: true,
    deliverables: [
      'Attività concordate e rendicontate',
      'Aggiornamenti periodici',
      'Validità 6 mesi',
    ],
    atecoCode: '621000',
  },
  {
    slug: 'sprint-progetto',
    name: 'Sprint di progetto',
    shortDescription:
      'Due settimane di lavoro focalizzato su una funzionalità o su un blocco di prodotto.',
    description:
      'Uno sprint di due settimane con obiettivo definito, pianificazione, sviluppo e demo finale. Pensato per chi vuole avanzare rapidamente su una parte del prodotto senza gestire un team interno.',
    kind: 'project',
    unitLabel: 'sprint',
    minQuantity: 1,
    maxQuantity: 6,
    quantityStep: 1,
    priceCents: 140000,
    b2bPriceCents: 125000,
    requiresPayment: true,
    featured: true,
    deliverables: [
      'Pianificazione e obiettivo condiviso',
      'Sviluppo e test',
      'Demo e documentazione',
    ],
  },
  {
    slug: 'audit-tecnico',
    name: 'Audit tecnico',
    shortDescription:
      'Analisi di codice, infrastruttura e performance con un piano di intervento prioritizzato.',
    description:
      'Un audit su misura per capire lo stato di salute di un prodotto esistente: qualità del codice, sicurezza, performance, dipendenze, deploy. Ricevi un documento con criticità, priorità e stime.',
    kind: 'package',
    unitLabel: 'audit',
    minQuantity: 1,
    maxQuantity: 1,
    priceCents: 49000,
    b2bPriceCents: 45000,
    requiresPayment: true,
    featured: false,
    deliverables: ['Report con criticità e priorità', 'Stime indicative', 'Call di presentazione'],
  },
  {
    slug: 'setup-deploy',
    name: 'Setup deploy e CI/CD',
    shortDescription:
      'Ambiente di produzione, pipeline di deploy e backup configurati e documentati.',
    description:
      'Configurazione di una base solida per portare il progetto online: repository, pipeline di build e test, ambienti, deploy, variabili, backup e monitoraggio essenziale. Con documentazione per il team.',
    kind: 'package',
    unitLabel: 'intervento',
    minQuantity: 1,
    maxQuantity: 1,
    priceCents: 39000,
    b2bPriceCents: 35000,
    requiresPayment: true,
    featured: false,
    deliverables: [
      'Pipeline di build e deploy',
      'Ambiente di produzione',
      'Documentazione operativa',
    ],
  },
  {
    slug: 'gestione-strutture-informatiche',
    name: 'Gestione strutture informatiche',
    shortDescription:
      'Gestione e funzionamento on-site di sistemi informatici e strutture di elaborazione dati.',
    description:
      'Codice ATECO: 622020 – Attività di gestione di strutture informatiche.\n\nFornitura di servizi di gestione e funzionamento on-site dei sistemi informatici e delle strutture di elaborazione dati dei clienti, inclusi i servizi di assistenza relativi alle attività svolte. Ideale per aziende che vogliono esternalizzare il presidio operativo della propria infrastruttura IT.',
    kind: 'package',
    unitLabel: 'mese',
    minQuantity: 1,
    maxQuantity: 12,
    quantityStep: 1,
    priceCents: 25000,
    b2bPriceCents: 22000,
    requiresPayment: true,
    featured: false,
    deliverables: [
      'Gestione on-site sistemi informatici',
      'Assistenza operativa',
      'Monitoraggio e manutenzione',
    ],
    atecoCode: '622020',
  },
  {
    slug: 'grafica-pagine-web',
    name: 'Grafica di pagine web',
    shortDescription:
      'Progettazione dell’aspetto visivo di siti e interfacce web: layout, gerarchia visiva, responsive design.',
    description:
      'Codice ATECO: 741201 – Grafica di pagine web.\n\nProgettazione dell’aspetto visivo di pagine web e interfacce digitali: layout, gerarchia visiva, componenti grafiche, responsive design e resa visiva della navigazione. Il servizio riguarda la parte grafica e visuale dell’esperienza web, non lo sviluppo backend o la scrittura di codice.',
    kind: 'project',
    unitLabel: 'pagina',
    minQuantity: 1,
    maxQuantity: 20,
    quantityStep: 1,
    priceCents: 30000,
    b2bPriceCents: 27000,
    requiresPayment: true,
    featured: false,
    deliverables: [
      'Mockup e layout pagine web',
      'Gerarchia visiva e componenti grafiche',
      'Responsive design',
    ],
    atecoCode: '741201',
  },
  {
    slug: 'contenuti-blog',
    name: 'Redazione contenuti blog',
    shortDescription:
      'Creazione di contenuti testuali originali per blog, articoli e newsletter pubblicati da terzi.',
    description:
      'Codice ATECO: 901102 – Attività di blogger indipendenti.\n\nCreazione di contenuti testuali originali destinati alla pubblicazione online (blog, articoli, newsletter). Il servizio è pensato per blogger indipendenti i cui contenuti vengono pubblicati da terzi (testate, portali, editori). Non include produzione di vlog o contenuti video.',
    kind: 'hourly',
    unitLabel: 'articolo',
    minQuantity: 1,
    maxQuantity: 20,
    quantityStep: 1,
    priceCents: 7000,
    b2bPriceCents: 6300,
    requiresPayment: true,
    featured: false,
    deliverables: [
      'Articoli testuali originali',
      'Revisione e consegna',
      'Pubblicazione su canale terzo',
    ],
    atecoCode: '901102',
  },
  {
    slug: 'campagne-marketing',
    name: 'Conduzione campagne di marketing',
    shortDescription:
      'Gestione operativa di campagne pubblicitarie e di marketing: promozione, direct mailing, merchandising.',
    description:
      'Codice ATECO: 731102 – Conduzione di campagne di marketing e altri servizi pubblicitari.\n\nGestione dell’andamento di campagne pubblicitarie e di marketing: promozione di prodotti, lancio di prodotti audiovisivi, attività di fidelizzazione (merchandising), marketing nei punti vendita, direct mailing e consulenza di marketing. Il servizio riguarda l’esecuzione e la gestione operativa della promozione, non l’ideazione creativa o l’influencer marketing.',
    kind: 'project',
    unitLabel: 'campagna',
    minQuantity: 1,
    maxQuantity: 6,
    quantityStep: 1,
    priceCents: 75000,
    b2bPriceCents: 68000,
    requiresPayment: true,
    featured: false,
    deliverables: ['Piano esecutivo campagna', 'Materiali promozionali', 'Report di avanzamento'],
    atecoCode: '731102',
  },
  {
    slug: 'consulenza-gestionale',
    name: 'Consulenza imprenditoriale e gestionale',
    shortDescription:
      'Consulenza strategica e organizzativa a imprese: pianificazione, controllo, change management.',
    description:
      'Codice ATECO: 702009 – Consulenza imprenditoriale e altre attività di consulenza gestionale n.c.a.\n\nPrestazione di servizi di consulenza, orientamento e assistenza operativa a imprese e organizzazioni in materia di pianificazione strategica e organizzativa, efficienza e controllo, procedure, avvio d’impresa, change management e obiettivi di marketing. Servizio pensato per consulenti di management indipendenti.',
    kind: 'appointment',
    durationMinutes: 60,
    priceCents: 10500,
    b2bPriceCents: 9500,
    requiresPayment: false,
    featured: false,
    deliverables: ['Sessione di consulenza gestionale', 'Nota di sintesi con raccomandazioni'],
    atecoCode: '702009',
  },
])

export function getService(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug)
}

export function isAppointment(service: Service): boolean {
  return service.kind === 'appointment'
}

export function priceFor(service: Service, accountType: 'b2c' | 'b2b'): number {
  if (accountType === 'b2b' && service.b2bPriceCents !== undefined) {
    return service.b2bPriceCents
  }
  return service.priceCents
}

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100)
}

export function quantityLabel(service: Service, quantity: number): string {
  if (service.kind === 'appointment') return service.name
  const unit = service.unitLabel ?? 'unità'
  const plural = quantity === 1 ? unit : unit.endsWith('a') ? `${unit.slice(0, -1)}e` : `${unit}i`
  return `${quantity} ${plural}`
}
