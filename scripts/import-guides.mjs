#!/usr/bin/env node
/**
 * Upsert content/species-guides/*.json into species_guides.
 *
 *   node scripts/import-guides.mjs --dry-run
 *   node scripts/import-guides.mjs
 *
 * Two transports, picked by what is in the environment:
 *   DATABASE_URL                                  → direct Postgres
 *   SUPABASE_URL + SUPABASE_SECRET_KEY            → PostgREST with a secret key
 *
 * The Postgres route needs the pooler password; the REST route works with the
 * secret key the page manager already uses, so content can ship without
 * rotating credentials. Both refuse to write a file that fails validation, and
 * both abort the batch if a slug has no species row.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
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

const row = (g) => ({
  tank_setup: g.tank_setup,
  feeding_guide: g.feeding_guide,
  tank_mates: g.tank_mates,
  common_diseases: g.common_diseases,
  breeding: g.breeding,
  maintenance_schedule: g.maintenance_schedule,
  common_mistakes: g.common_mistakes,
  faq: g.faq,
  meta_title: g.meta_title,
  meta_description: g.meta_description,
  published: true,
})

// ── Postgres ────────────────────────────────────────────────────────────────
async function importViaPostgres(url) {
  const pg = (await import('pg')).default
  const pool = new pg.Pool({ connectionString: url, ssl: /neon|supabase|sslmode=require/.test(url) ? { rejectUnauthorized: false } : undefined })
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    for (const { guide, words } of guides) {
      const { rows } = await client.query('SELECT id FROM species WHERE slug = $1', [guide.slug])
      if (rows.length === 0) throw new Error('no species row for slug ' + guide.slug)
      const r = row(guide)
      await client.query(
        `INSERT INTO species_guides (species_id, tank_setup, feeding_guide, tank_mates,
            common_diseases, breeding, maintenance_schedule, common_mistakes, faq,
            meta_title, meta_description, published)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true)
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
        [rows[0].id, JSON.stringify(r.tank_setup), JSON.stringify(r.feeding_guide),
         JSON.stringify(r.tank_mates), JSON.stringify(r.common_diseases), JSON.stringify(r.breeding),
         r.maintenance_schedule, r.common_mistakes, JSON.stringify(r.faq),
         r.meta_title, r.meta_description]
      )
      console.log((dryRun ? '[dry-run] ' : '') + '✓ ' + guide.slug + ' — ' + words + ' words')
    }
    await client.query(dryRun ? 'ROLLBACK' : 'COMMIT')
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {})
    throw e
  } finally {
    client.release()
    await pool.end()
  }
}

// ── PostgREST ───────────────────────────────────────────────────────────────
async function importViaRest(url, key) {
  const api = url.replace(/\/$/, '') + '/rest/v1/'
  const headers = { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }
  for (const { guide, words } of guides) {
    const found = await fetch(api + 'species?slug=eq.' + encodeURIComponent(guide.slug) + '&select=id', { headers })
    if (!found.ok) throw new Error('lookup failed for ' + guide.slug + ': HTTP ' + found.status)
    const rows = await found.json()
    if (rows.length === 0) throw new Error('no species row for slug ' + guide.slug)

    const body = { species_id: rows[0].id, ...row(guide) }
    if (!dryRun) {
      const res = await fetch(api + 'species_guides?on_conflict=species_id', {
        method: 'POST',
        headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error('upsert failed for ' + guide.slug + ': HTTP ' + res.status + ' ' + (await res.text()).slice(0, 200))
    }
    console.log((dryRun ? '[dry-run] ' : '') + '✓ ' + guide.slug + ' — ' + words + ' words')
  }
}

const databaseUrl = process.env.DATABASE_URL
const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SECRET_KEY

try {
  if (databaseUrl) {
    await importViaPostgres(databaseUrl)
  } else if (supabaseUrl && supabaseKey) {
    await importViaRest(supabaseUrl, supabaseKey)
  } else {
    console.error('set DATABASE_URL, or SUPABASE_URL + SUPABASE_SECRET_KEY')
    process.exit(1)
  }
  console.log(dryRun ? '\ndry run: nothing written' : '\nimported ' + guides.length + ' guide(s)')
} catch (e) {
  console.error('✗ ' + e.message)
  process.exit(1)
}
