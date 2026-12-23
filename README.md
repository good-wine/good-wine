# Giuliano Buonvino

Sito personale e piattaforma multilingua con portfolio, blog, prenotazioni, pagamenti, area clienti e amministrazione.

## Stack

- Next.js 16 e React 19
- TypeScript strict e Tailwind CSS 4
- Drizzle ORM e SQLite/libSQL
- Nexi, Vercel Analytics e Speed Insights
- Vitest e Playwright

## Avvio

Prerequisiti: Node.js 22+ e pnpm 12.

```bash
pnpm install
pnpm setup
pnpm dev
```

`ADMIN_PASSWORD` è obbligatoria per il setup del database. Usa `.env.local` per le configurazioni locali.

## Comandi

```bash
pnpm check          # formattazione, typecheck, lint, audit e test
pnpm build          # build di produzione
pnpm test:e2e       # smoke test browser
pnpm db:generate    # genera una migrazione Drizzle
pnpm db:migrate     # applica le migrazioni
pnpm db:seed        # inizializza i dati
```

## Produzione

In produzione sono obbligatorie `APP_URL` HTTPS, `SESSION_SECRET`, `ADMIN_PASSWORD`, `NEXI_MODE=live`, le credenziali Nexi e la configurazione database remota quando applicabile.
