import { loadEnvFile } from 'node:process'
import { closeDatabase, createDatabase, runMigrations } from './client'
import { seedDatabase } from './seed-data'

for (const file of ['.env.local', '.env']) {
  try {
    loadEnvFile(file)
  } catch {
    // file opzionale
  }
}

const bundle = createDatabase()
await runMigrations(bundle)
const summary = await seedDatabase(bundle.db)
closeDatabase(bundle)

console.info('[seed] completato', summary)
if (summary.demoSeeded) {
  console.info(
    '[seed] account demo: cliente@example.com / ClienteDemo123! · luca@studioaurora.example / AziendaDemo123!',
  )
}
