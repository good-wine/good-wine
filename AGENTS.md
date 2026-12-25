<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Guida per agent

Sito personale + area clienti/admin: Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS 4, Drizzle ORM su SQLite (`better-sqlite3` / libSQL). pnpm, Node >= 22. Testi, messaggi di validazione e errori API in italiano. `package.json` è la fonte di verità per i comandi.

## Comandi

- `pnpm dev` — server di sviluppo (Turbopack).
- `pnpm build` / `pnpm start` — build e serve di produzione.
- `pnpm typecheck` — `tsc --noEmit`.
- `pnpm lint` — ESLint su tutto il repo.
- `pnpm format` / `pnpm format:check` — Prettier (no punti e virgola, singole virgolette, `printWidth: 100`, `tabWidth: 2`, trailing comma "all").
- `pnpm test` / `pnpm vitest run <file>` — Vitest. Filtro per nome: `-t "nome"`. `@/` risolve su `src/`.
- `pnpm check` — formattazione → typecheck → lint → audit → test. Non include Playwright: `pnpm test:e2e` a parte.
- `pnpm test:e2e` — Playwright/Chromium (`workers: 1`). Avvia `pnpm dev --hostname 127.0.0.1 --port 3100` da sé e riusa un server già attivo fuori CI; sovrascrivi con `PLAYWRIGHT_BASE_URL`.
- `pnpm audit` — `pnpm audit --prod --audit-level=high`.
- `pnpm audit:prod` — `node scripts/audit-production.mjs` (richiede server attivo e `AUDIT_BASE_URL`, default `http://127.0.0.1:3200`).
- DB: `pnpm db:generate` (migrazione da `src/lib/db/schema.ts`), `pnpm db:migrate` (applica `drizzle/`), `pnpm db:push` (evita: salta le migrazioni committate), `pnpm db:seed`, `pnpm db:reset` (cancella il DB locale), `pnpm db:reset-remote`, `pnpm setup` (migra e semina; richiede `ADMIN_PASSWORD`).

CI esegue `pnpm check`, `pnpm build`, Playwright e `pnpm audit:prod`. Il deploy su Vercel parte solo se `VERCEL_TOKEN` è impostato.

## Database

- Schema: `src/lib/db/schema.ts`; migrazioni committate in `drizzle/`. Dopo modifiche allo schema: `pnpm db:generate`, commetti il SQL, non modificare mai migrazioni già applicate.
- `next dev` / `next build` non eseguono migrazioni: su checkout nuovo le pagine che usano il DB falliscono finché non lanci `pnpm db:migrate` (o `pnpm setup`).
- `DATABASE_URL` (Turso/libSQL, remoto o `file:`) con `DATABASE_PATH` di default `./data/app.db`. `drizzle.config.ts` legge `process.env` direttamente (nessun dotenv): per `db:generate`/`db:migrate` esporta le variabili o carica `.env.local`.
- `getDb()` è il singleton di processo (`src/lib/db/client.ts`): usalo solo ai bordi di composizione (route handler, pagine, auth/session), mai dentro i servizi. I servizi ricevono `DatabaseClient` come primo argomento e lanciano `AppError`/`errors.*`. Nei test si usa `getDbBundle()` su DB `:memory:`.
- `db:seed` / `db:reset` caricano `.env.local` poi `.env`; richiedono `ADMIN_PASSWORD` (nessun default).
- `tests/setup.ts` mocka `next/navigation`, `next/headers`, `next-themes` e `src/lib/env`, esegue le migrazioni su `:memory:` e svuota tutte le tabelle dopo ogni test: se aggiungi tabelle, aggiungile alla lista di pulizia.

## Architettura

- `src/app/[locale]/` (lingue `it`/`en`, default `it`; `src/i18n/routing.ts`). Route group: `(public)`, `(auth)`, `(account)/dashboard`, `(admin)/admin`, `[...rest]`. `src/app/api/` contiene i route handler.
- Il proxy (`src/proxy.ts`, Next.js 16; sostituisce il deprecato `middleware.ts`) reindirizza le richieste senza prefisso di locale verso `/it` e, in produzione, nasconde `/servizi` e `/contatti` (rewrite a `/it/pagina-inesistente`).
- Handler sottili: `handleApi(...)` (CSRF same-origin + errori JSON uniformi), `parseBody(request, schema)` (schemi da `src/lib/validation.ts`), `requireApiUser()`/`requireApiAdmin()` (`src/lib/api.ts`), poi il service.
- Guardie pagine: `requireUser()`/`requireAdmin()` (`src/lib/auth/guards.ts`). Cookie di sessione contiene il token grezzo; `sessions.id` memorizza l'HMAC-SHA256 del token (`__Host-gb_session` in produzione).
- Mai fidarsi di prezzo, stato pagamento o proprietà inviati dal client: prezzi e IVA derivano da `src/config/catalog.ts` (`priceFor(service, accountType: 'b2c' | 'b2b')`, `VAT_RATE = 22`).
- `src/lib/env.ts` è l'unico modulo che parse/valida `process.env`. Produzione: `APP_URL` HTTPS pubblico, `SESSION_SECRET` esplicita (≥32, non placeholder), `ADMIN_PASSWORD`, `NEXI_MODE=live` (mock rifiutato), `NEXI_API_KEY` + `NEXI_WEBHOOK_SECRET` in live, niente `SEED_DEMO`, `DATABASE_AUTH_TOKEN` per DB remoto, `MAIL_MODE=smtp` richiede `SMTP_HOST/USER/PASS`, `MAIL_FROM` pubblico, `NEXT_PUBLIC_ADSENSE_CLIENT_ID`, `NEXT_PUBLIC_ADSENSE_ACCOUNT`, `NEXT_PUBLIC_ADSENSE_VERIFICATION` e `NEXT_PUBLIC_AHREFS_ANALYTICS_KEY` opzionali per analytics (AdSense script, meta tag `google-adsense-account`, meta tag `google-site-verification`, script Ahrefs `analytics.ahrefs.com`). Aggiungi nuove variabili in `env.ts` e specchiale nel mock di `tests/setup.ts` (già leggermente fuori sync).
- Header di sicurezza in `next.config.ts` (`headers()`); CSP generata per richiesta in `src/proxy.ts` con nonce imprevedibile (`x-nonce`) passato a Next.js sia come header di richiesta sia di risposta, necessario per gli script inline di streaming/hydration. In produzione niente `unsafe-inline` in `script-src` né `unsafe-eval`: `script-src` ammette `'self'`, il nonce per-request, i domini analytics (`analytics.ahrefs.com`, `cloud.umami.is`, `va.vercel-scripts.com`) e i domini Google necessari ad AdSense (`pagead2`/`tpc.googlesyndication.com`, `*.adtrafficquality.google`, `fundingchoicesmessages.google.com`, `googleads.g.doubleclick.net`). `style-src` usa nonce e hash; `style-src-attr 'unsafe-inline'` è l'unica eccezione, necessaria perché AdSense imposta via `setAttribute` lo stile degli iframe pubblicitari. `object-src 'none'`; `connect-src`, `frame-src` e `img-src` sono limitate alle origini necessarie per AdSense (inclusi `*.adtrafficquality.google`, `fundingchoicesmessages.google.com` e `www.google.com`). Le route devono restare dinamiche per generare il nonce ad ogni richiesta. In sviluppo si aggiungono `unsafe-eval` (Turbopack HMR) e `unsafe-inline` per gli stili (Tailwind/motion). `Referrer-Policy: no-referrer`. `sw.js` ha cache headers in `next.config.ts`.
- Propagazione del nonce: i Server Component lo leggono con `getNonce()` (`src/lib/csp.ts`) o `headers()`, i Client Component tramite `useNonce()` (`src/components/site/nonce-provider.tsx`). `JsonLd` è il wrapper locale `src/components/site/json-ld.tsx` (quello di `@buonvino/react` non supporta `nonce`); tutti gli script nativi (BotID, AdSense, Ahrefs, Umami) e i JSON-LD ricevono il nonce. Non usare attributi `style` inline nell'HTML SSR: usare classi o CSSOM dopo il mount. La `style-src` di produzione include gli hash SHA-256 dei fogli `<style>` iniettati a runtime da Sonner e Vaul (`thirdPartyStyleHashes` in `src/proxy.ts`): se aggiorni quelle librerie, verifica e aggiorna gli hash. Zod è configurato in modalità `jitless` in `src/instrumentation-client.ts` per evitare la feature detection con `new Function` bloccata dalla CSP. Il layout espone `window.__webpack_nonce__` con il nonce per-request così `react-style-singleton`/`react-remove-scroll-bar` applicano il nonce ai `<style>` iniettati a runtime (blocco scroll di Sheet). BotID è corretto con `patches/botid@1.5.16.patch` (prop `nonce` su `BotIdClient`, applicata da pnpm).
- `next.config.ts` è avvolto da `withBundleAnalyzer` (attivo con `ANALYZE=true pnpm build`): mantieni il wrapper se modifichi il config. Dev aliasa `@buonvino/react` a `./node_modules/@buonvino/react/dist/index.js` (turbopack `resolveAlias`).
- `src/app/globals.css` contiene override intenzionali dei design token: non "ripulirli".
- Sitemap/robots generati da `src/app/sitemap.ts` e `src/app/robots.ts`. Post in `content/blog/` (it) e `content/blog/en/` (stessi slug; frontmatter `title`, `excerpt`, `date`; `draft: true` nasconde il post). Altri contenuti in `src/config/`.
- Metatags SEO (stato dell'arte 2026): helper condiviso `src/lib/seo.ts` (`buildPublicMetadata`) usato da layout, homepage, blog, servizi, portfolio, chi-sono, contatti, privacy, note legali, cookie policy. Include Open Graph completo (`website`/`article`/`product` con immagini, locale, alternateLocale, publishedTime, authors, section, tags), Twitter Card (`summary_large_image`, creator, site), robots (`index/follow`, `googleBot`), alternates linguistici con `x-default`, canonical URL, icone e manifest. Pagine private (auth/account/admin) non indicizzate.
- `robots.txt` (`src/app/robots.txt`): regole separate per `*`, `Googlebot`, `Bingbot` (con blocco `/api/`, `/_next/`, `/_vercel/`, pagine private) e blocco totale per crawler AI (`GPTBot`, `CCBot`, `Anthropic-AI`, `Google-Extended`, `AppleBot`, `Bytespider`, `PerplexityBot`, ecc.) a protezione IP dei contenuti. Sitemap assoluta. Campo `host` rimosso (deprecato).
- `llms.txt` (`public/llms.txt`): file strutturato per modelli linguistici con titolo, sintesi, pagine principali, contenuti tecnici e contatti (seguendo lo standard https://llmstxt.com/).
- Form: react-hook-form + `zodResolver` + schemi da `src/lib/validation.ts`.

## Analytics

- Vercel Web Analytics: pacchetto `@vercel/analytics`; componente `<Analytics />` da `@vercel/analytics/next` inserito nel root layout `src/app/[locale]/layout.tsx` (prima di `</Providers>`).
- Attivare Web Analytics nella dashboard di Vercel (sidebar → Analytics → Enable) e deployare: le route `/_vercel/insights/*` vengono aggiunte automaticamente al prossimo deploy.
- Richiede un progetto Vercel connesso al repo; i dati appaiono nella dashboard dopo le prime visite.

## Speed Insights

- Vercel Speed Insights: pacchetto `@vercel/speed-insights`; componente `<SpeedInsights />` da `@vercel/speed-insights/next` inserito nel root layout `src/app/[locale]/layout.tsx` (accanto a `<Analytics />`).
- Attivare Speed Insights nella dashboard di Vercel (sidebar → Speed Insights) e deployare: le route `/_vercel/speed-insights/*` vengono aggiunte automaticamente al prossimo deploy.
- Richiede un progetto Vercel connesso al repo; le Core Web Vitals appaiono nella dashboard dopo le prime visite.

## BotID (protezione bot)

- Pacchetto `botid` v1.5.16 (patch locale `patches/botid@1.5.16.patch` per passare il `nonce` allo script inline).
- Client-side: `<BotIdClient protect={BOT_ID_PROTECTED_ROUTES} />` nel root layout `src/app/[locale]/layout.tsx`.
- Server-side: `checkBotId()` chiamato automaticamente da `handleApi()` in `src/lib/api.ts` per tutte le route elencate in `src/lib/botid.ts` (`BOT_ID_PROTECTED_ROUTES`).
- Route protette: auth (register, login, logout, forgot-password, reset-password, verify-email, resend-verification, accept-invitation, mfa/verify), contatto, prenotazioni, profilo, MFA profilo, chat.
- Route escluse: `/api/health`, `/api/payments/webhook` (chiamate da Nexi, non dal browser).
- Abilitare "Vercel BotID Deep Analysis" nella dashboard Vercel → Firewall → Rules (piani Pro/Enterprise).
- Locale: `checkBotId()` restituisce sempre `isBot: false` a meno di `developmentOptions`.

## Flusso di registrazione

- `/contatti` è la pagina pubblica di registrazione (sostituisce `/registrati`, che reindirizza a `/contatti`). `RegistrationForm` (`src/components/forms/registration-form.tsx`) chiama `POST /api/auth/register`. Il vecchio `ContactForm` esiste ancora ma non è più la pagina pubblica di registrazione.

## UI/UX

Prima di creare UI nuova, controlla `src/components/ui/`: esistono già `Skeleton*`, `Reveal`, `PageTransition`, `Toaster`/`useToast`/`useToastActions`, `BackToTop`, `ReadingProgress`, `EmptyState`, `SearchFilter<T>`, `ConfirmDialog`, più skeleton di dashboard/prenotazioni/conversazioni in `skeleton-page.tsx`.

- Ogni `<Section>` della homepage usa `<Reveal once>` (varianti `fade`, `slide-up`, `slide-down`, `scale`, `none`; rispetta `prefers-reduced-motion`).
- Caricamento: skeleton invece di pagine vuote. Stato vuoto: `EmptyState` invece di testi "nessun dato".
- Azioni distruttive: `ConfirmDialog`. Notifiche: `useToastActions().success/error/warning` (`error` usa la variante `destructive`).
- Chat: UI ottimistica (messaggi visibili prima della conferma server, stati `sending`/`error`).
- PWA: `manifest.json` + `sw.js` registrati in `layout.tsx`. View Transitions attive tra le pagine (disattivate con `prefers-reduced-motion`).

## Test

- Vitest include solo `src/**/*.test.ts` e `tests/**/*.test.ts` (niente `.tsx`). I test di componente sono file `.test.ts` con `// @vitest-environment jsdom` (default: node).
- Playwright copre rotte pubbliche, `/api/health`, consenso cookie e layout da 320px a 5K. `e2e/public-site.spec.ts` verifica dettagli legali e URL della sitemap: le modifiche ai contenuti possono richiedere l'aggiornamento dei test.
- Playwright richiede Chromium installato localmente (`pnpm exec playwright install --with-deps chromium`); la CI installa il browser e le relative dipendenze prima dei test.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
