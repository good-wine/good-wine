export type SkillGroup = {
  title: string
  description: string
  items: string[]
}

/**
 * TODO: adatta l'elenco alle competenze reali e al livello dichiarabile.
 */
export const skillGroups: SkillGroup[] = [
  {
    title: 'Frontend',
    description: 'Interfacce accessibili, veloci e manutenibili, costruite su un design system.',
    items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'HTML semantico', 'WCAG 2.2'],
  },
  {
    title: 'Backend e API',
    description:
      'Servizi affidabili, contratti chiari e validazione dei dati fin dal primo livello.',
    items: ['Node.js', 'TypeScript', 'REST', 'GraphQL', 'Zod', 'Autenticazione e sessioni'],
  },
  {
    title: 'Database',
    description: 'Modelli dati semplici da evolvere, con integrità e performance sotto controllo.',
    items: ['PostgreSQL', 'SQLite', 'MySQL', 'Drizzle ORM', 'Prisma', 'Redis'],
  },
  {
    title: 'Deploy e infrastruttura',
    description: 'Pipeline ripetibili, ambienti documentati e monitoraggio essenziale.',
    items: ['Docker', 'CI/CD', 'Vercel', 'Cloudflare', 'Linux', 'Backup e monitoraggio'],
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
