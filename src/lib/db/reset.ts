import fs from 'node:fs'
import path from 'node:path'
import { loadEnvFile } from 'node:process'
import { closeDatabase, createDatabase, runMigrations } from './client'
import { seedDatabase } from './seed-data'
import { env } from '../env'

for (const file of ['.env.local', '.env']) {
  try {
    loadEnvFile(file)
  } catch {
    // file opzionale
  }
}

const value = env()
if (value.DATABASE_URL && !value.DATABASE_URL.startsWith('file:')) {
  throw new Error(
    'db:reset non è supportato su DATABASE_URL remoto. Usa un DATABASE_URL file: locale oppure svuota le tabelle dal pannello Turso.',
  )
}

const localPath = value.DATABASE_URL
  ? value.DATABASE_URL.slice('file:'.length)
  : value.DATABASE_PATH
if (localPath === ':memory:') {
  throw new Error('DATABASE_PATH non può essere :memory: per il reset.')
}

const databasePath = path.resolve(localPath)
for (const suffix of ['', '-wal', '-shm']) {
  const target = `${databasePath}${suffix}`
  if (fs.existsSync(target)) {
    fs.unlinkSync(target)
    console.info(`[reset] rimosso ${target}`)
  }
}

const bundle = createDatabase()
await runMigrations(bundle)
const summary = await seedDatabase(bundle.db)
closeDatabase(bundle)
console.info('[reset] database ricreato', summary)
