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
      message: 'Duration is required for appointments.',
    })
  }
  if (service.kind !== 'appointment' && !service.unitLabel) {
    ctx.addIssue({
      code: 'custom',
      path: ['unitLabel'],
      message: 'Unit is required for packages and hourly services.',
    })
  }
  if (service.maxQuantity < service.minQuantity) {
    ctx.addIssue({
      code: 'custom',
      path: ['maxQuantity'],
      message: 'Maximum quantity cannot be lower than minimum.',
    })
  }
})

export type Service = z.infer<typeof serviceSchema>
export type ServiceKind = Service['kind']

export const services: Service[] = serviceSchema.array().parse([
  {
    slug: 'chat-conoscitiva',
    name: 'Discovery call',
    shortDescription:
      '30 minutes to get to know each other, understand the need, and assess together if I can help.',
    description:
      'A no-obligation video call to frame the project, clarify objectives and constraints, and understand which path makes the most sense. At the end you receive a summary with next steps.',
    kind: 'appointment',
    durationMinutes: 30,
    priceCents: 0,
    requiresPayment: false,
    featured: true,
    deliverables: ['Initial needs analysis', 'Indications on next steps'],
  },
  {
    slug: 'consulenza-tecnica',
    name: 'Technical consulting',
    shortDescription:
      'One hour of targeted consulting on architecture, performance, integrations, or stack choices.',
    description:
      'An individual session to solve a technical doubt or make an informed decision: architecture, database, API, performance, security, technology choices. Includes a written summary with conclusions.',
    kind: 'appointment',
    durationMinutes: 60,
    priceCents: 12000,
    b2bPriceCents: 11000,
    requiresPayment: false,
    featured: true,
    deliverables: ['Recorded session (if requested)', 'Summary note with recommendations'],
    atecoCode: '622010',
  },
  {
    slug: 'sviluppo-a-ore',
    name: 'Hourly development',
    shortDescription:
      'Full stack development hours to use on agreed activities, with transparent reporting.',
    description:
      'A pre-paid pool of hours for evolutions, fixes, integrations, or new features. Every activity is agreed and reported; unused hours remain valid for 6 months.',
    kind: 'hourly',
    unitLabel: 'hour',
    minQuantity: 5,
    maxQuantity: 80,
    quantityStep: 1,
    priceCents: 7000,
    b2bPriceCents: 6200,
    requiresPayment: true,
    featured: true,
    deliverables: [
      'Agreed and reported activities',
      'Periodic updates',
      '6-month validity',
    ],
    atecoCode: '621000',
  },
  {
    slug: 'sprint-progetto',
    name: 'Project sprint',
    shortDescription:
      'Two weeks of focused work on a feature or product block.',
    description:
      'A two-week sprint with defined objective, planning, development, and final demo. For those who want to advance quickly on a product part without managing an internal team.',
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
      'Shared planning and objective',
      'Development and testing',
      'Demo and documentation',
    ],
  },
  {
    slug: 'audit-tecnico',
    name: 'Technical audit',
    shortDescription:
      'Code, infrastructure, and performance analysis with a prioritized intervention plan.',
    description:
      'A tailored audit to understand the health of an existing product: code quality, security, performance, dependencies, deploy. You receive a document with criticalities, priorities, and estimates.',
    kind: 'package',
    unitLabel: 'audit',
    minQuantity: 1,
    maxQuantity: 1,
    priceCents: 49000,
    b2bPriceCents: 45000,
    requiresPayment: true,
    featured: false,
    deliverables: ['Report with criticalities and priorities', 'Indicative estimates', 'Presentation call'],
  },
  {
    slug: 'setup-deploy',
    name: 'Deploy and CI/CD setup',
    shortDescription:
      'Production environment, deploy pipeline, and backups configured and documented.',
    description:
      'Configuration of a solid base to bring the project online: repository, build and test pipeline, environments, deploy, variables, backups, and essential monitoring. With documentation for the team.',
    kind: 'package',
    unitLabel: 'intervention',
    minQuantity: 1,
    maxQuantity: 1,
    priceCents: 39000,
    b2bPriceCents: 35000,
    requiresPayment: true,
    featured: false,
    deliverables: [
      'Build and deploy pipeline',
      'Production environment',
      'Operational documentation',
    ],
  },
  {
    slug: 'gestione-strutture-informatiche',
    name: 'IT infrastructure management',
    shortDescription:
      'On-site management and operation of IT systems and data processing structures.',
    description:
      'ATECO Code: 622020 – Management of IT structures.\n\nProvision of on-site management and operation services for IT systems and data processing structures of clients, including assistance services related to the activities performed. Ideal for companies that want to outsource the operational oversight of their IT infrastructure.',
    kind: 'package',
    unitLabel: 'month',
    minQuantity: 1,
    maxQuantity: 12,
    quantityStep: 1,
    priceCents: 25000,
    b2bPriceCents: 22000,
    requiresPayment: true,
    featured: false,
    deliverables: [
      'On-site IT systems management',
      'Operational assistance',
      'Monitoring and maintenance',
    ],
    atecoCode: '622020',
  },
  {
    slug: 'grafica-pagine-web',
    name: 'Web page graphic design',
    shortDescription:
      'Design of the visual aspect of websites and web interfaces: layout, visual hierarchy, responsive design.',
    description:
      'ATECO Code: 741201 – Graphic design of web pages.\n\nDesign of the visual aspect of web pages and digital interfaces: layout, visual hierarchy, graphic components, responsive design, and visual rendering of navigation. The service concerns the graphic and visual part of the web experience, not backend development or code writing.',
    kind: 'project',
    unitLabel: 'page',
    minQuantity: 1,
    maxQuantity: 20,
    quantityStep: 1,
    priceCents: 30000,
    b2bPriceCents: 27000,
    requiresPayment: true,
    featured: false,
    deliverables: [
      'Web page mockups and layouts',
      'Visual hierarchy and graphic components',
      'Responsive design',
    ],
    atecoCode: '741201',
  },
  {
    slug: 'contenuti-blog',
    name: 'Blog content writing',
    shortDescription:
      'Creation of original textual content for blogs, articles, and newsletters published by third parties.',
    description:
      'ATECO Code: 901102 – Independent blogging activities.\n\nCreation of original textual content destined for online publication (blogs, articles, newsletters). The service is intended for independent bloggers whose content is published by third parties (newspapers, portals, publishers). Does not include vlog or video content production.',
    kind: 'hourly',
    unitLabel: 'article',
    minQuantity: 1,
    maxQuantity: 20,
    quantityStep: 1,
    priceCents: 7000,
    b2bPriceCents: 6300,
    requiresPayment: true,
    featured: false,
    deliverables: [
      'Original textual articles',
      'Review and delivery',
      'Publication on third-party channel',
    ],
    atecoCode: '901102',
  },
  {
    slug: 'campagne-marketing',
    name: 'Marketing campaign management',
    shortDescription:
      'Operational management of advertising and marketing campaigns: promotion, direct mailing, merchandising.',
    description:
      'ATECO Code: 731102 – Management of advertising campaigns and other advertising services.\n\nManagement of advertising and marketing campaigns: product promotion, launch of audiovisual products, loyalty activities (merchandising), point-of-sale marketing, direct mailing, and marketing consulting. The service concerns the execution and operational management of promotion, not creative ideation or influencer marketing.',
    kind: 'project',
    unitLabel: 'campaign',
    minQuantity: 1,
    maxQuantity: 6,
    quantityStep: 1,
    priceCents: 75000,
    b2bPriceCents: 68000,
    requiresPayment: true,
    featured: false,
    deliverables: ['Executive campaign plan', 'Promotional materials', 'Progress report'],
    atecoCode: '731102',
  },
  {
    slug: 'consulenza-gestionale',
    name: 'Entrepreneurial and management consulting',
    shortDescription:
      'Strategic and organizational consulting for companies: planning, control, change management.',
    description:
      'ATECO Code: 702009 – Entrepreneurial and other management consulting activities n.c.a.\n\nProvision of consulting, guidance, and operational assistance services to businesses and organizations on strategic and organizational planning, efficiency and control, procedures, business startup, change management, and marketing objectives. Service designed for independent management consultants.',
    kind: 'appointment',
    durationMinutes: 60,
    priceCents: 10500,
    b2bPriceCents: 9500,
    requiresPayment: false,
    featured: false,
    deliverables: ['Management consulting session', 'Summary note with recommendations'],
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
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100)
}

export function quantityLabel(service: Service, quantity: number): string {
  if (service.kind === 'appointment') return service.name
  const unit = service.unitLabel ?? 'unit'
  const plural = quantity === 1 ? unit : unit.endsWith('a') ? `${unit.slice(0, -1)}e` : `${unit}i`
  return `${quantity} ${plural}`
}