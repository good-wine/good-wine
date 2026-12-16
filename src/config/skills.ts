export type SkillGroup = {
  title: string
  description: string
  items: string[]
}

export const skillGroups: SkillGroup[] = [
  {
    title: 'Frontend',
    description: 'Interfacce accessibili, veloci e manutenibili, costruite su un design system.',
    items: [
      'React',
      'Next.js',
      'TypeScript',
      'Tailwind CSS',
      'HTML semantico',
      'WCAG 2.2',
      'Vue',
      'Angular',
      'Nuxt',
      'Tauri',
    ],
  },
  {
    title: 'Backend e API',
    description:
      'Servizi affidabili, contratti chiari e validazione dei dati fin dal primo livello.',
    items: [
      'Node.js',
      'TypeScript',
      'REST',
      'GraphQL',
      'Zod',
      'Autenticazione e sessioni',
      'Python',
      'Rust',
      'Elixir',
    ],
  },
  {
    title: 'Altri linguaggi e sistemi critici',
    description:
      'Linguaggi per sistemi embedded, di sicurezza e alta affidabilità.',
    items: ['Ada', 'SPARK'],
  },
  {
    title: 'Database',
    description: 'Modelli dati semplici da evolvere, con integrità e performance sotto controllo.',
    items: ['PostgreSQL', 'SQLite', 'MySQL', 'Drizzle ORM', 'Prisma', 'Redis'],
  },
  {
    title: 'Deploy e infrastruttura',
    description: 'Pipeline ripetibili, ambienti documentati e monitoraggio essenziale.',
    items: [
      'Docker',
      'CI/CD',
      'Vercel',
      'Cloudflare',
      'Linux',
      'Backup e monitoraggio',
      'AWS',
      'Google Cloud',
      'Microsoft Azure',
      'Hetzner',
      'Scaleway',
    ],
  },
  {
    title: 'Integrazioni e pagamenti',
    description: 'Collegamenti con servizi esterni progettati per fallire in modo sicuro.',
    items: ['Nexi', 'Stripe', 'Webhook', 'Email transazionali', 'API di terze parti'],
  },
  {
    title: 'Metodo',
    description: 'Un processo leggero, con decisioni esplicite e documentazione utile.',
    items: [
      'Analisi requisiti',
      'Prototipazione',
      'Test automatizzati',
      'Code review',
      'Documentazione',
    ],
  },
]

export const skillGroupsEn: SkillGroup[] = [
  {
    title: 'Frontend',
    description: 'Accessible, fast and maintainable interfaces built on a design system.',
    items: [
      'React',
      'Next.js',
      'TypeScript',
      'Tailwind CSS',
      'Semantic HTML',
      'WCAG 2.2',
      'Vue',
      'Angular',
      'Nuxt',
      'Tauri',
    ],
  },
  {
    title: 'Backend and APIs',
    description: 'Reliable services, clear contracts and data validation from the first layer.',
    items: [
      'Node.js',
      'TypeScript',
      'REST',
      'GraphQL',
      'Zod',
      'Authentication and sessions',
      'Python',
      'Rust',
      'Elixir',
    ],
  },
  {
    title: 'Other languages and critical systems',
    description:
      'Languages for embedded, security and high-assurance systems.',
    items: ['Ada', 'SPARK'],
  },
  {
    title: 'Database',
    description:
      'Data models that are easy to evolve, with integrity and performance under control.',
    items: ['PostgreSQL', 'SQLite', 'MySQL', 'Drizzle ORM', 'Prisma', 'Redis'],
  },
  {
    title: 'Deployment and infrastructure',
    description: 'Repeatable pipelines, documented environments and essential monitoring.',
    items: [
      'Docker',
      'CI/CD',
      'Vercel',
      'Cloudflare',
      'Linux',
      'Backups and monitoring',
      'AWS',
      'Google Cloud',
      'Microsoft Azure',
      'Hetzner',
      'Scaleway',
    ],
  },
  {
    title: 'Integrations and payments',
    description: 'External service connections designed to fail safely.',
    items: ['Nexi', 'Stripe', 'Webhooks', 'Transactional email', 'Third-party APIs'],
  },
  {
    title: 'Method',
    description: 'A lightweight process with explicit decisions and useful documentation.',
    items: [
      'Requirements analysis',
      'Prototyping',
      'Automated testing',
      'Code review',
      'Documentation',
    ],
  },
]

export function getSkillGroups(locale: 'it' | 'en' = 'it'): SkillGroup[] {
  return locale === 'en' ? skillGroupsEn : skillGroups
}
