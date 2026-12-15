<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Guida per agent

Sito personale + area clienti/admin: Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS 4, Drizzle ORM su SQLite (`better-sqlite3` / libSQL). pnpm, Node >= 22. Testi, messaggi di validazione e errori API in italiano. `package.json` è la fonte di verità per i comandi; note dettagliate in `.github/copilot-instructions.md`.

## Comandi

- `pnpm dev` — server di sviluppo (Turbopack).
- `pnpm build` / `pnpm start` — build e serve di produzione.
- `pnpm typecheck` — `tsc --noEmit` (`strict` + `noUncheckedIndexedAccess`).
- `pnpm lint` — ESLint su tutto il repo.
- `pnpm format` / `pnpm format:check` — Prettier: no punti e virgola, singole virgolette, `printWidth: 100`, `tabWidth: 2`, trailing comma "all".
- `pnpm test` / `pnpm vitest run <file>` — Vitest. Un solo file: `pnpm vitest run src/lib/services/__tests__/booking-service.test.ts`; filtro per nome: `-t "nome"`. `@/` risolve su `src/`.
- `pnpm check` — typecheck → lint → audit → test. Non include Playwright: per le modifiche UI esegui `pnpm test:e2e` a parte.
- `pnpm test:e2e` — Playwright/Chromium (progetto singolo, `workers: 1`). Avvia `pnpm dev --hostname 127.0.0.1 --port 3100` da sé e riusa un server già attivo fuori CI; sovrascrivi con `PLAYWRIGHT_BASE_URL`.
- `pnpm audit` — `pnpm audit --prod --audit-level=high`, fallisce su vulnerabilità high/critical.
- `pnpm audit:prod` — audit Playwright delle rotte in produzione (richiede un server già avviato e `AUDIT_BASE_URL`, default `http://127.0.0.1:3200`).
- DB: `pnpm db:generate` (nuova migrazione da `src/lib/db/schema.ts`), `pnpm db:migrate` (applica `drizzle/`), `pnpm db:push` (evita: salta le migrazioni committate), `pnpm db:seed`, `pnpm db:reset` (solo file locale: cancella il DB), `pnpm setup` (migra e semina).

CI esegue `pnpm check`, `pnpm build`, Playwright (`pnpm test:e2e`) e l'audit produzione (`pnpm audit:prod`). Il deploy su Vercel parte solo se `VERCEL_TOKEN` è impostato.

## Database

- Schema: `src/lib/db/schema.ts`; migrazioni committate in `drizzle/`. Dopo modifiche allo schema: `pnpm db:generate`, commetti il SQL, non modificare mai migrazioni già eseguite.
- `getDb()` è il singleton di processo da `src/lib/db/client.ts`: usalo solo ai bordi di composizione (route handler, pagine, auth/session), mai dentro i servizi. I servizi ricevono `DatabaseClient` come primo argomento e lanciano `AppError`/`errors.*`.
- `next dev` / `next build` non eseguono migrazioni: su checkout nuovo le pagine che usano il DB falliscono finché non lanci `pnpm db:migrate` (o `pnpm setup`).
- `DATABASE_URL` (Turso/libSQL, remoto o `file:`) con `DATABASE_PATH` di default `./data/app.db` (`data/`, `*.db` e `*.db-wal/-shm` sono gitignored). `drizzle.config.ts` legge `process.env` direttamente (nessun dotenv): per `db:generate`/`db:migrate` esporta le variabili o carica `.env.local`.
- `db:seed` / `db:reset` caricano `.env.local` poi `.env`. `db:seed` e `pnpm setup` richiedono `ADMIN_PASSWORD` (nessun default).

## Architettura

- Route group: `(public)` (marketing/blog/portfolio/legale; `(public)/layout.tsx` avvolge le pagine in `PageShell`), `(auth)` (login/recupero), `(account)/dashboard` (cliente), `(admin)/admin` (admin); `src/app/api/` contiene i route handler.
- Handler sottili: `handleApi(...)` (CSRF same-origin + errori JSON uniformi), `parseBody(request, schema)` con schemi da `src/lib/validation.ts`, `requireApiUser()`/`requireApiAdmin()`, poi il service.
- Mai fidarsi di prezzo, stato pagamento o proprietà inviati dal client: prezzi e IVA derivano da `src/config/catalog.ts` (`priceFor`, `VAT_RATE = 22`).
- Guardie pagine: `requireUser()`/`requireAdmin()` in `src/lib/auth/guards.ts`. I cookie di sessione contengono il token grezzo; `sessions.id` memorizza l'HMAC-SHA256 del token.
- `src/lib/env.ts` è l'unico modulo dell'app che parse/valida `process.env` (produzione: `APP_URL` HTTPS pubblico, `SESSION_SECRET` esplicita, `ADMIN_PASSWORD`, `NEXI_MODE=live`, niente `SEED_DEMO`; con `NEXI_MODE=live` placeholder o URL di test bloccano i pagamenti con un errore esplicito). `drizzle.config.ts` legge `DATABASE_URL`/`DATABASE_PATH`/`DATABASE_AUTH_TOKEN` direttamente per le migrazioni: per `db:generate`/`db:migrate` esporta le variabili o carica `.env.local`. Aggiungi nuove variabili in `env.ts` e specchiale nel mock di `tests/setup.ts` (già leggermente fuori sync).
- Header di sicurezza e CSP in `next.config.ts` (`headers()`); `src/proxy.ts` fa solo il redirect canonico host+HTTPS verso `www.goodwine.click` in produzione.
- `@buonvino/react` sono le primitive UI (traspilate in `next.config.ts`); componenti dell'app in `src/components/`. `src/app/globals.css` contiene override intenzionali dei design token: non "ripulirli".
- `next.config.ts` è avvolto da `withBundleAnalyzer` (attivo con `ANALYZE=true pnpm build`): mantieni il wrapper se modifichi il config.
- Post nel `content/blog/` (italiano) e `content/blog/en/` (inglese, stessi slug; frontmatter `title`, `excerpt`, `date`; `draft: true` nasconde il post). Altri contenuti del sito in `src/config/`.
- Form: react-hook-form + `zodResolver` + schemi da `src/lib/validation.ts`.

## Flusso di registrazione

- `/contatti` è la pagina pubblica di registrazione (sostituisce `/registrati`, che reindirizza a `/contatti`). `RegistrationForm` in `src/components/forms/registration-form.tsx` chiama `POST /api/auth/register`. Il vecchio `ContactForm` (`src/components/forms/contact-form.tsx`) esiste ancora nel repo ma non è più la pagina pubblica di registrazione.

## UI/UX

Prima di creare UI nuova, controlla `src/components/ui/`: esistono già `Skeleton*`, `Reveal`, `PageTransition`, `Toaster`/`useToast`/`useToastActions`, `BackToTop`, `ReadingProgress`, `EmptyState`, `SearchFilter<T>`, `ConfirmDialog`, più `DashboardSkeleton`, `BookingSkeleton`, `BookingsSkeleton`, `ConversationListSkeleton` in `skeleton-page.tsx`.

- Ogni `<Section>` della homepage usa `<Reveal once>` (varianti `fade`, `slide-up`, `slide-down`, `scale`, `none`; rispetta `prefers-reduced-motion`).
- Caricamento: skeleton invece di pagine vuote. Stato vuoto: `EmptyState` invece di testi "nessun dato".
- Azioni distruttive: `ConfirmDialog`. Notifiche: `useToastActions().success/error/warning` (`error` usa la variante `destructive`).
- Chat: UI ottimistica (messaggi visibili prima della conferma server, stati `sending`/`error`).
- PWA: `manifest.json` + `sw.js` registrati in `layout.tsx`. View Transitions attive tra le pagine (disattivate con `prefers-reduced-motion`).

## Test

- Vitest include solo `src/**/*.test.ts` e `tests/**/*.test.ts` (niente `.tsx`). I test di componente sono file `.test.ts` con `// @vitest-environment jsdom` (default: node); es. `src/components/dashboard/booking-create-form.test.ts`.
- `tests/setup.ts` mocka `next/navigation`, `next/headers`, `next-themes` e `src/lib/env`, esegue le migrazioni su un DB `:memory:` e svuota tutte le tabelle dopo ogni test: se aggiungi tabelle, aggiungile alla lista di pulizia.
- Playwright copre rotte pubbliche, `/api/health`, consenso cookie e layout da 320px a 5K. `e2e/public-site.spec.ts` verifica dettagli legali e URL della sitemap: le modifiche ai contenuti possono richiedere l'aggiornamento dei test.
