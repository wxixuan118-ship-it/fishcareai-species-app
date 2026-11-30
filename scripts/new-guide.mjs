#!/usr/bin/env node
/**
 * Scaffold a new guide file: node scripts/new-guide.mjs <slug>
 *
 * Writes content/species-guides/<slug>.json with TODO placeholders. The file is
 * deliberately invalid until every block is written — validate-guides.mjs fails
 * on it, and import-guides.mjs refuses to publish it.
 */
import { existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { emptyTemplate } from './lib/guide-schema.mjs'

const slug = process.argv[2]
if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  console.error('usage: node scripts/new-guide.mjs <kebab-case-slug>')
  process.exit(1)
}

const DIR = join(process.cwd(), 'content', 'species-guides')
const path = join(DIR, slug + '.json')

if (existsSync(path)) {
  console.error(path + ' already exists')
  process.exit(1)
}

writeFileSync(path, JSON.stringify(emptyTemplate(slug), null, 2) + '\n')
console.log('created ' + path + ' — fill every TODO, then run: node scripts/validate-guides.mjs ' + slug)
