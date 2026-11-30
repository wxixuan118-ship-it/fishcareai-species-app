#!/usr/bin/env node
/**
 * Validate every guide in content/species-guides.
 *
 *   node scripts/validate-guides.mjs            # all files
 *   node scripts/validate-guides.mjs tiger-barb # one file
 *
 * Exit code 1 when any file fails, so it can gate a deploy or a commit.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { validateGuide } from './lib/guide-schema.mjs'

const DIR = join(process.cwd(), 'content', 'species-guides')

const only = process.argv.slice(2)
const files = readdirSync(DIR)
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .filter((f) => only.length === 0 || only.includes(f.replace(/\.json$/, '')))

if (files.length === 0) {
  console.error('no guide files found in ' + DIR)
  process.exit(1)
}

let failed = 0
const rows = []

for (const file of files) {
  const path = join(DIR, file)
  let parsed
  try {
    parsed = JSON.parse(readFileSync(path, 'utf8'))
  } catch (e) {
    console.error('✗ ' + file + ' — invalid JSON: ' + e.message)
    failed++
    continue
  }

  const result = validateGuide(parsed)
  if (result.words) rows.push({ file, words: result.words, counts: result.counts })

  if (result.ok) {
    console.log('✓ ' + file + ' — ' + result.words + ' words, ' +
      result.counts.diseases + ' diseases, ' + result.counts.faq + ' FAQ, ' +
      result.counts.mates + ' compatible mates')
  } else {
    failed++
    console.error('✗ ' + file + ' — ' + result.errors.length + ' problem(s)')
    for (const e of result.errors) console.error('    ' + (e.path || '(root)') + ': ' + e.message)
  }
}

if (rows.length > 1) {
  const avg = Math.round(rows.reduce((s, r) => s + r.words, 0) / rows.length)
  console.log('\n' + rows.length + ' guides, average ' + avg + ' words')
}

if (failed > 0) {
  console.error('\n' + failed + ' file(s) failed validation')
  process.exit(1)
}
console.log('\nall guides valid')
