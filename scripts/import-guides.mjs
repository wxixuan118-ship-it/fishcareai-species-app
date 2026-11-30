#!/usr/bin/env node
/**
 * Upsert content/species-guides/*.json into species_guides.
 *
 *   DATABASE_URL=postgres://… node scripts/import-guides.mjs --dry-run
 *   DATABASE_URL=postgres://… node scripts/import-guides.mjs
 *
 * Refuses to write a file that fails validation, and refuses to publish a guide
 * for a slug that has no species row.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import pg from 'pg'
import { validateGuide } from './lib/guide-schema.mjs'

const dryRun = process.argv.includes('--dry-run')
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const DIR = join(process.cwd(), 'content', 'species-guides')

const files = readdirSync(DIR)
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .filter((f) => only.length === 0 || only.includes(f.replace(/\.json$/, '')))

if (files.length === 0) {
  console.error('no guide files to import')
  process.exit(1)
}

const guides = []
let failed = 0
for (const file of files) {
  const guide = JSON.parse(readFileSync(join(DIR, file), 'utf8'))
  const result = validateGuide(guide)
  if (!result.ok) {
    failed++
    console.error('✗ ' + file + ' failed validation — run scripts/validate-guides.mjs for detail')
    continue
  }
  guides.push({ file, guide, words: result.words })
}
if (failed > 0) process.exit(1)

const url = process.env.DATABASE_URL
if (!url) {
  console.error('DATABASE_URL is not set')
  process.exit(1)
}

const pool = new pg.Pool({ connectionString: url, ssl: /sslmode=require|neon|supabase/.test(url) ? { rejectUnauthorized: false } : undefined })
const client = await pool.connect()

try {
  await client.query('BEGIN')

  for (const { file, guide, words } of guides) {
    const { rows } = await client.query('SELECT id FROM species WHERE slug = $1', [guide.slug])
    if (rows.length === 0) {
      throw new Error(file + ': no species row for slug ' + guide.slug)
    }
    const speciesId = rows[0].id

    await client.query(
      `INSERT INTO species_guides (
         species_id, tank_setup, feeding_guide, tank_mates, common_diseases, breeding,
         maintenance_schedule, common_mistakes, faq, meta_title, meta_description, published
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true)
       ON CONFLICT (species_id) DO UPDATE SET
         tank_setup = EXCLUDED.tank_setup,
         feeding_guide = EXCLUDED.feeding_guide,
         tank_mates = EXCLUDED.tank_mates,
         common_diseases = EXCLUDED.common_diseases,
         breeding = EXCLUDED.breeding,
         maintenance_schedule = EXCLUDED.maintenance_schedule,
         common_mistakes = EXCLUDED.common_mistakes,
         faq = EXCLUDED.faq,
         meta_title = EXCLUDED.meta_title,
         meta_description = EXCLUDED.meta_description,
         published = true,
         updated_at = NOW()`,
      [
        speciesId,
        JSON.stringify(guide.tank_setup),
        JSON.stringify(guide.feeding_guide),
        JSON.stringify(guide.tank_mates),
        JSON.stringify(guide.common_diseases),
        JSON.stringify(guide.breeding),
        guide.maintenance_schedule,
        guide.common_mistakes,
        JSON.stringify(guide.faq),
        guide.meta_title,
        guide.meta_description,
      ]
    )
    console.log((dryRun ? '[dry-run] ' : '') + '✓ ' + guide.slug + ' — ' + words + ' words')
  }

  await client.query(dryRun ? 'ROLLBACK' : 'COMMIT')
  console.log(dryRun ? '\ndry run: rolled back' : '\nimported ' + guides.length + ' guide(s)')
} catch (e) {
  await client.query('ROLLBACK').catch(() => {})
  console.error('✗ ' + e.message)
  process.exitCode = 1
} finally {
  client.release()
  await pool.end()
}
