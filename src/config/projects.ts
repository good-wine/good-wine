export type Project = {
  slug: string
  title: string
  eyebrow: string
  typeLabel: string
  summary: string
  description: string[]
  role: string
  stack: string[]
  highlights: string[]
  sourceUrl: string
  sourceLabel: string
  statusNote?: string
  accent: 'burgundy' | 'gold' | 'rose' | 'merlot'
}

export const projects: Project[] = [
  {
    slug: 'urlcleansebot',
    title: 'URLCleanseBot',
    eyebrow: 'Open source · privacy · Rust',
    typeLabel: 'Contributo open source',
    summary:
      'Bot Telegram che ripulisce i link dai parametri di tracciamento e propone alternative attente alla privacy.',
    description: [
      'I link condivisi possono contenere parametri di tracciamento, redirect e varianti specifiche delle piattaforme. URLCleanseBot automatizza la pulizia nei messaggi Telegram usando regole provenienti da più fonti, normalizzazione e controlli aggiuntivi.',
      'Nel repository pubblico sono documentati contributi di Giuliano al refactoring modulare, alle interfacce testabili, ai test e benchmark, all’osservabilità Prometheus/OpenTelemetry e a miglioramenti di sicurezza e deploy. È un progetto collaborativo, non un lavoro individuale.',
    ],
    role: 'Contributo documentato: architettura, test e osservabilità',
    stack: ['Rust', 'Tokio', 'Teloxide', 'Axum', 'SQLx', 'Prometheus', 'OpenTelemetry'],
    highlights: [
      'Regole di pulizia multi-sorgente',
      'Test, benchmark e metriche',
      'Protezione SSRF nell’espansione dei link',
    ],
    sourceUrl: 'https://github.com/good-wine/urlcleansebot',
    sourceLabel: 'Repository e codice',
    accent: 'burgundy',
  },
  {
    slug: 'nfc-remote-smartcard',
    title: 'NFC Remote Smartcard',
    eyebrow: 'Open source · Rust · Tauri',
    typeLabel: 'Progetto open source',
    summary:
      'Progetto multi-client per usare uno smartphone come lettore NFC remoto collegato al computer.',
    description: [
      'Il progetto esplora un modo per usare la smartcard NFC dello smartphone da applicazioni sul computer, coordinando pairing e comunicazione tra dispositivi diversi.',
      'Il repository documenta un core Rust condiviso, client desktop e mobile, una web app basata su WebAssembly e un’estensione browser. La struttura separa protocollo e trasporto dalle interfacce specifiche delle piattaforme.',
    ],
    role: 'Progetto open source · architettura multi-client',
    stack: ['Rust', 'Tauri 2', 'WebAssembly', 'Svelte', 'TypeScript', 'Kotlin', 'Swift'],
    highlights: [
      'Core condiviso tra client',
      'Desktop, mobile, web ed estensione browser',
      'Pairing e comunicazione locale',
    ],
    sourceUrl: 'https://github.com/good-wine/nfc-remote-smartcard',
    sourceLabel: 'Repository e architettura',
    accent: 'gold',
  },
  {
    slug: 'imperial-media-provenance',
    title: 'Imperial',
    eyebrow: 'Open source · media forensics · Python',
    typeLabel: 'Ricerca · alpha',
    summary:
      'Prototipo offline-first per analizzare provenienza e segnali di manipolazione nei media e produrre report strutturati.',
    description: [
      'Imperial è un progetto di ricerca per organizzare verifiche su immagini, audio e video: combina controlli di provenienza C2PA, analisi multimodale e contesto geografico in un flusso con revisione umana.',
      'Il repository descrive API, worker e console di analisi, con report esportabili anche in STIX 2.1. Il progetto è dichiarato alpha e pre-release: interfacce e formati possono cambiare e non è pronto per l’uso in casi reali senza validazione indipendente.',
    ],
    role: 'Progetto open source · pipeline e strumenti di verifica',
    stack: ['Python', 'FastAPI', 'Celery', 'PostgreSQL', 'C2PA', 'STIX 2.1', 'Rust'],
    highlights: [
      'Flusso di analisi offline-first',
      'Revisione umana e report strutturati',
      'Stato alpha dichiarato e limiti documentati',
    ],
    sourceUrl: 'https://github.com/good-wine/imperial',
    sourceLabel: 'Repository, documentazione e stato',
    statusNote: 'Alpha · pre-release · non pronto per uso operativo',
    accent: 'rose',
  },
  {
    slug: 'kingdom-obscura-skin',
    title: 'Kingdom Obscura — skin del forum',
    eyebrow: 'Design system · interfaccia community',
    typeLabel: 'Design di interfaccia',
    summary:
      'Sistema visivo dark per una community fantasy: identità cinematografica, sezioni leggibili e dati del forum a colpo d’occhio.',
    description: [
      'La skin di Kingdom Obscura combina un’apertura visiva immersiva con un’interfaccia scura pensata per consultare categorie, discussioni e statistiche della community.',
      'La pagina pubblica mostra superfici e gerarchie coerenti, accenti blu per navigazione e contenuti, e colori distinti per i gruppi. I crediti del forum attribuiscono il design a Goodwine (aka MillenniumBug) e lo sviluppo a Kohei.',
    ],
    role: 'Design della skin · credit pubblici: Goodwine',
    stack: ['ForumCommunity', 'Design system', 'UI dark', 'Gerarchia visiva'],
    highlights: [
      'Direzione visiva dark e immersiva',
      'Categorie, discussioni e statistiche',
      'Codifica cromatica per i gruppi',
    ],
    sourceUrl: 'https://paopu.forumcommunity.net/',
    sourceLabel: 'Apri il forum e i crediti',
    accent: 'merlot',
  },
]

import { projectsEn } from './projects.en'

export function getProjects(locale: 'it' | 'en' = 'it'): Project[] {
  return locale === 'en' ? projectsEn : projects
}

export function getProject(slug: string, locale: 'it' | 'en' = 'it') {
  return getProjects(locale).find((project) => project.slug === slug)
}
