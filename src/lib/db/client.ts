import fs from 'node:fs'
import path from 'node:path'
import { createClient, type Client } from '@libsql/client'
import { drizzle, type LibSQLDatabase } from 'drizzle-orm/libsql'
import { migrate } from 'drizzle-orm/libsql/migrator'
import * as schema from './schema'
import { env } from '../env'

export type DatabaseClient = LibSQLDatabase<typeof schema>

export type DbBundle = {
  db: DatabaseClient
  client: Client
}

function targetFromEnv(): { url: string; authToken?: string } {
  const value = env()
  if (value.DATABASE_URL) {
    return { url: value.DATABASE_URL, authToken: value.DATABASE_AUTH_TOKEN }
  }
  if (value.DATABASE_PATH === ':memory:') {
    return { url: ':memory:' }
  }
  return { url: `file:${path.resolve(value.DATABASE_PATH)}` }
}

async function applyPragmas(client: Client): Promise<void> {
  const statements = [
    'PRAGMA foreign_keys = ON',
    'PRAGMA journal_mode = WAL',
    'PRAGMA busy_timeout = 5000',
    'PRAGMA synchronous = NORMAL',
  ]
  for (const statement of statements) {
    try {
      await client.execute(statement)
    } catch {
      // Database remoto (Turso): i pragma sono gestiti dal server.
    }
  }
}

export function createDatabase(url?: string, authToken?: string): DbBundle {
  const target = url ? { url, authToken } : targetFromEnv()
  if (target.url.startsWith('file:')) {
    const filePath = target.url.slice('file:'.length).split('?')[0]
    if (filePath && filePath !== ':memory:') {
      fs.mkdirSync(path.dirname(path.resolve(filePath)), { recursive: true })
    }
  }
  const client = createClient({ url: target.url, authToken: target.authToken })
  const db = drizzle(client, { schema })
  // Il client serializza le operazioni sulla stessa connessione: i pragma
  // accodati per primi vengono eseguiti prima delle query successive.
  void applyPragmas(client)
  return { db, client }
}

export async function runMigrations(bundle: DbBundle, migrationsFolder = './drizzle') {
  await applyPragmas(bundle.client)
  await migrate(bundle.db, { migrationsFolder })
}

export function closeDatabase(bundle: DbBundle): void {
  bundle.client.close()
}

const globalForDb = globalThis as unknown as { __gbDb?: DbBundle }

export function getDbBundle(): DbBundle {
  if (!globalForDb.__gbDb) {
    globalForDb.__gbDb = createDatabase()
  }
  return globalForDb.__gbDb
}

export function getDb(): DatabaseClient {
  return getDbBundle().db
}

export { schema }
