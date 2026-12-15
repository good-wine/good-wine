import type { Project } from './projects'

export const projectsEn: Project[] = [
  {
    slug: 'urlcleansebot',
    title: 'URLCleanseBot',
    eyebrow: 'Open source · privacy · Rust',
    typeLabel: 'Open source contribution',
    summary:
      'Telegram bot that cleans tracking parameters from links and suggests privacy-friendly alternatives.',
    description: [
      'Shared links can contain tracking parameters, redirects and platform-specific variants. URLCleanseBot automates cleanup in Telegram messages using rules from multiple sources, normalization and additional checks.',
      'The public repository documents Giuliano’s contributions to modular refactoring, testable interfaces, tests and benchmarks, Prometheus/OpenTelemetry observability, and security and deployment improvements. It is a collaborative project, not individual work.',
    ],
    role: 'Documented contribution: architecture, testing and observability',
    stack: ['Rust', 'Tokio', 'Teloxide', 'Axum', 'SQLx', 'Prometheus', 'OpenTelemetry'],
    highlights: [
      'Multi-source cleanup rules',
      'Tests, benchmarks and metrics',
      'SSRF protection during link expansion',
    ],
    sourceUrl: 'https://github.com/good-wine/urlcleansebot',
    sourceLabel: 'Repository and code',
    accent: 'burgundy',
  },
  {
    slug: 'nfc-remote-smartcard',
    title: 'NFC Remote Smartcard',
    eyebrow: 'Open source · Rust · Tauri',
    typeLabel: 'Open source project',
    summary:
      'Multi-client project that lets a smartphone act as a remote NFC reader connected to a computer.',
    description: [
      'The project explores a way to use the smartphone’s NFC smartcard from desktop applications, coordinating pairing and communication across different devices.',
      'The repository documents a shared Rust core, desktop and mobile clients, a WebAssembly-based web app and a browser extension. The structure separates protocol and transport from platform-specific interfaces.',
    ],
    role: 'Open source project · multi-client architecture',
    stack: ['Rust', 'Tauri 2', 'WebAssembly', 'Svelte', 'TypeScript', 'Kotlin', 'Swift'],
    highlights: [
      'Shared core across clients',
      'Desktop, mobile, web and browser extension',
      'Pairing and local communication',
    ],
    sourceUrl: 'https://github.com/good-wine/nfc-remote-smartcard',
    sourceLabel: 'Repository and architecture',
    accent: 'gold',
  },
  {
    slug: 'imperial-media-provenance',
    title: 'Imperial',
    eyebrow: 'Open source · media forensics · Python',
    typeLabel: 'Research · alpha',
    summary:
      'Offline-first prototype to analyze media provenance and manipulation signals and produce structured reports.',
    description: [
      'Imperial is a research project that organizes checks on images, audio and video: it combines C2PA provenance checks, multimodal analysis and geographic context in a workflow with human review.',
      'The repository describes APIs, workers and an analysis console, with reports exportable in STIX 2.1. The project is declared alpha and pre-release: interfaces and formats may change and it is not ready for real-world use without independent validation.',
    ],
    role: 'Open source project · verification pipeline and tools',
    stack: ['Python', 'FastAPI', 'Celery', 'PostgreSQL', 'C2PA', 'STIX 2.1', 'Rust'],
    highlights: [
      'Offline-first analysis workflow',
      'Human review and structured reports',
      'Declared alpha status and documented limits',
    ],
    sourceUrl: 'https://github.com/good-wine/imperial',
    sourceLabel: 'Repository, documentation and status',
    statusNote: 'Alpha · pre-release · not ready for operational use',
    accent: 'rose',
  },
  {
    slug: 'kingdom-obscura-skin',
    title: 'Kingdom Obscura — forum skin',
    eyebrow: 'Design system · community interface',
    typeLabel: 'Interface design',
    summary:
      'Dark visual system for a fantasy community: cinematic identity, readable sections and forum data at a glance.',
    description: [
      'The Kingdom Obscura skin combines an immersive visual opening with a dark interface designed for browsing community categories, discussions and statistics.',
      'The public page shows coherent surfaces and hierarchy, blue accents for navigation and content, and distinct colors for groups. The forum credits attribute the design to Goodwine (aka MillenniumBug) and development to Kohei.',
    ],
    role: 'Skin design · public credits: Goodwine',
    stack: ['ForumCommunity', 'Design system', 'Dark UI', 'Visual hierarchy'],
    highlights: [
      'Dark, immersive visual direction',
      'Categories, discussions and statistics',
      'Color coding for groups',
    ],
    sourceUrl: 'https://paopu.forumcommunity.net/',
    sourceLabel: 'Open the forum and credits',
    accent: 'merlot',
  },
]
