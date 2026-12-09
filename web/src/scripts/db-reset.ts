/**
 * Remise à zéro avant la mise en production (D13) : supprime tous les médias (fichiers du bucket
 * compris, via Payload) puis le schéma Postgres `payload` en entier. IRRÉVERSIBLE.
 *
 * Garde-fou : ne fait rien sans RESET_CONFIRM=fondationstarkhold.org.
 *   PowerShell : $env:RESET_CONFIRM='fondationstarkhold.org'; pnpm db:reset
 * Ensuite : `pnpm migrate:prod`, `pnpm seed:admin`, puis le contenu réel (README, section 7).
 */
import { sql } from '@payloadcms/db-postgres'
import { getPayload } from 'payload'

import config from '@payload-config'

const CONFIRM = 'fondationstarkhold.org'

if (process.env.RESET_CONFIRM !== CONFIRM) {
  console.error(
    `Remise à zéro NON effectuée. Cette commande efface tout le contenu, les comptes et les médias.\n` +
      `Pour confirmer : RESET_CONFIRM=${CONFIRM} (voir l'en-tête de src/scripts/db-reset.ts).`,
  )
  process.exit(1)
}

const payload = await getPayload({ config })

const media = await payload.find({ collection: 'media', limit: 0, depth: 0, pagination: false })
payload.logger.info(`Suppression de ${media.docs.length} média(s) et de leurs fichiers…`)
for (const doc of media.docs) {
  await payload.delete({
    collection: 'media',
    id: doc.id,
    overrideAccess: true,
    context: { disableRevalidate: true },
  })
}

payload.logger.info('Suppression du schéma « payload »…')
await payload.db.drizzle.execute(sql`DROP SCHEMA IF EXISTS payload CASCADE`)
// Recréé vide : la migration initiale crée les tables dans « payload » mais pas le schéma.
await payload.db.drizzle.execute(sql`CREATE SCHEMA payload`)

payload.logger.info(
  'Base remise à zéro. Étapes suivantes : pnpm migrate:prod, pnpm seed:admin, contenu réel.',
)
process.exit(0)
