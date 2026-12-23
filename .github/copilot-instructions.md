## Project

Personal portfolio with customer and admin areas built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, Drizzle ORM, and SQLite (`better-sqlite3`). The package manager is pnpm (Node >=22). The public site, authenticated areas, and API routes share a single repository and database.

For Next.js changes, this project uses the rules in `AGENTS.md`: read the relevant local guide under `node_modules/next/dist/docs/` before using APIs or conventions that may differ from older Next.js versions. Preserve that warning in future updates to `AGENTS.md`; it is not a generic instruction.

## Commands

Use pnpm for project commands:

- `pnpm dev` - start the Next.js development server with Turbopack.
- `pnpm build` - create a production build.
- `pnpm start` - serve the production build.
- `pnpm typecheck` - run `tsc --noEmit`.
- `pnpm lint` - run ESLint across the repository.
- `pnpm format:check` - verify Prettier formatting.
- `pnpm format` - format TypeScript, TSX, CSS, Markdown, and JSON files.
- `pnpm test` - run the full Vitest suite.
- `pnpm test:e2e` - run the Playwright browser smoke and accessibility tests (Chromium).
- `pnpm test:watch` - run Vitest in watch mode.
- `pnpm test:coverage` - run tests with V8 coverage.
- `pnpm audit` - run `pnpm audit --prod --audit-level=high`.
- `pnpm audit:prod` - run the production Playwright audit against `AUDIT_BASE_URL` (default `http://127.0.0.1:3200`).
- `pnpm check` - run formatting, typecheck, lint, audit, and tests in sequence.

Run one test file directly with `pnpm vitest run src/lib/services/booking-service.test.ts` (adjust the path). Vitest also accepts a test-name filter:

```sh
pnpm vitest run src/lib/services/booking-service.test.ts -t "should create appointment booking"
```

Database commands use Drizzle Kit:

- `pnpm db:generate` - generate a migration from `src/lib/db/schema.ts`.
- `pnpm db:migrate` - apply migrations from `drizzle/`.
- `pnpm db:push` - push schema directly to SQLite.
- `pnpm db:seed` - seed the configured database.
- `pnpm db:reset` - reset the database.
- `pnpm setup` - migrate and seed.

`DATABASE_PATH` defaults to `./data/app.db`. Set `ADMIN_PASSWORD` before running `pnpm db:seed` or `pnpm setup`; there is no default admin credential. Tests use `:memory:` via `tests/setup.ts`.

## Architecture

- `src/app/[locale]/(public)/` contains public marketing, blog, portfolio, service, legal, and contact pages. `(public)/layout.tsx` supplies the shared `PageShell`, header, and footer.
- `src/app/[locale]/(auth)/` contains login, registration, email verification, and password recovery pages. `src/app/[locale]/(account)/dashboard/` is the customer area; `src/app/[locale]/(admin)/admin/` is the admin area.
- `src/app/api/` contains Next.js route handlers. Route handlers are thin HTTP boundaries: validate and authorize the request, call a service, and return JSON.
- `src/lib/services/` contains domain operations. Services receive a Drizzle `DatabaseClient`, keep booking, auth, company, availability, contact, admin, and payment behavior out of route handlers, and raise `AppError` for domain failures.
- `src/lib/db/schema.ts` is the Drizzle schema source of truth. `src/lib/db/client.ts` configures SQLite, enables foreign keys/WAL/busy timeout, exposes the singleton database, and runs migrations.
- `src/lib/auth/` owns password handling, HMAC-hashed session cookies, tokens, rate limiting, and server-side guards.
- `src/lib/validation.ts` contains Zod request schemas. `src/lib/env.ts` validates environment variables and imposes production-specific payment and session rules.
- `src/lib/api.ts` provides `handleApi`, `parseBody`, `json`, `errorResponse`, same-origin CSRF checks, and API user/admin guards.
- `src/config/` contains site metadata and the portfolio/catalog/service/skills content used by public pages.
- `src/components/` contains shared marketing and site UI. UI primitives come from `@buonvino/react`; `src/components/providers.tsx` is the theme/toaster provider.
- `public/` contains static assets (manifest, icons, service worker). `src/app/sitemap.ts` generates the sitemap from current content, `src/app/robots.ts` generates localized robots rules, and `/api/health` checks database connectivity. `drizzle/` contains committed SQLite migrations.

## Code conventions

- Keep API route handlers behind `handleApi(...)`. It is the common boundary for same-origin protection and consistent Zod/`AppError` JSON responses.
- Use `parseBody(request, schema)` for JSON route input and schemas from `src/lib/validation.ts`. Convert domain failures to `errors.*` or `AppError` rather than inventing route-local response shapes.
- Routes requiring authentication use `requireApiUser()`/`requireApiAdmin()`; page/server-component authorization uses helpers in `src/lib/auth/guards.ts`.
- Keep customer pages behind `requireUser()` and admin pages behind `requireAdmin()`. Admin mutations must use `requireApiAdmin()` and the existing domain services; never trust a client-supplied price, payment state, or ownership claim.
- Use `@/` imports for `src/` modules. Keep direct database access out of route handlers and components by placing it in `src/lib/services/` or a small database/auth helper.
- Pass `DatabaseClient` into service functions rather than having services call `getDb()`; `getDb()` is appropriate at composition boundaries such as route handlers and auth/session code.
- Preserve the existing status and enum design in `src/lib/db/schema.ts` when changing domain state. Add or update Drizzle migrations instead of editing migrated database state directly.
- Use the existing session and password helpers; raw session tokens are cookie values, while `sessions.id` stores a SHA-256 HMAC of the token.
- Keep secrets and environment-dependent configuration in `src/lib/env.ts`; do not read arbitrary `process.env` values in route or service code.
- The Nexi integration has `mock` and `live` modes. Live mode requires API/webhook configuration; production requires `NEXI_MODE=live` and rejects demo seed data. Placeholder credentials or test base URLs block `live` payments with an explicit error instead of sending network requests.
- Production requires an explicit `ADMIN_PASSWORD` and a public HTTPS `APP_URL`. Authenticated SMTP connections must use TLS; port 465 uses implicit TLS and other ports require STARTTLS. In production `MAIL_MODE=console` logs an error and returns `{ ok: false }` instead of claiming success.
- User-facing copy is Italian. Preserve Italian validation and API messages unless the change explicitly targets an English surface.
- Tests are Vitest files under `src/**/*.test.ts` or `tests/**/*.test.ts`. Shared setup mocks Next navigation/headers/themes and migrates an in-memory SQLite database before tests. Add database cleanup for new tables to `tests/setup.ts`.
