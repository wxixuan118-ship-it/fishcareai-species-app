/**
 * Shape and quality gate for content/species-guides/<slug>.json.
 *
 * The JSON maps 1:1 onto the species_guides table, which the species profile now
 * renders inline (tank setup, feeding, tank mates, diseases, breeding,
 * maintenance, common mistakes, FAQ). The minimum lengths are deliberately
 * higher than "one sentence" — the whole point of the exercise is that a profile
 * must not ship with 40-word blocks that read like filler.
 *
 * Used by scripts/validate-guides.mjs (CI / pre-commit) and
 * scripts/import-guides.mjs (refuses to write an invalid file to the DB).
 */

export const MIN_TOTAL_WORDS = 800

const words = (value) =>
  typeof value === 'string' ? value.trim().split(/\s+/).filter((t) => /[A-Za-z0-9]/.test(t)).length : 0

const PLACEHOLDER = /\b(TODO|TBD|lorem ipsum|XXX|FIXME|\?\?\?)\b/i

const isText = (v) => typeof v === 'string' && v.trim().length > 0
const isNum = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0

/**
 * @typedef {{ path: string, message: string }} GuideError
 */

/**
 * @param {any} g parsed JSON
 * @returns {{ ok: boolean, errors: GuideError[], words: number, counts: Record<string, number> }}
 */
export function validateGuide(g) {
  /** @type {GuideError[]} */
  const errors = []
  const err = (path, message) => errors.push({ path, message })

  // every string in the file must be real text
  const walk = (value, path) => {
    if (typeof value === 'string') {
      if (!value.trim()) err(path, 'empty string')
      else if (PLACEHOLDER.test(value)) err(path, 'placeholder text left in')
    } else if (Array.isArray(value)) {
      value.forEach((v, i) => walk(v, path + '[' + i + ']'))
    } else if (value && typeof value === 'object') {
      Object.entries(value).forEach(([k, v]) => walk(v, path ? path + '.' + k : k))
    }
  }
  walk(g, '')

  if (!isText(g?.slug)) err('slug', 'required')
  else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(g.slug)) err('slug', 'must be a kebab-case slug')

  if (!isText(g?.meta_title)) err('meta_title', 'required')
  else if (g.meta_title.length > 65) err('meta_title', 'over 65 characters')

  if (!isText(g?.meta_description)) err('meta_description', 'required')
  else if (g.meta_description.length > 160) err('meta_description', 'over 160 characters')

  // ── tank setup ──────────────────────────────────────────────────────────────
  const t = g?.tank_setup ?? {}
  if (!isNum(t.min_size_liters)) err('tank_setup.min_size_liters', 'required, number > 0')
  if (!isNum(t.min_size_gallons)) err('tank_setup.min_size_gallons', 'required, number > 0')
  const tankMin = { substrate: 8, plants: 10, decor: 10, filtration: 10, lighting: 5, lid: 5 }
  for (const [field, min] of Object.entries(tankMin)) {
    if (!isText(t[field])) err('tank_setup.' + field, 'required')
    else if (words(t[field]) < min) err('tank_setup.' + field, 'needs ' + min + '+ words, has ' + words(t[field]))
  }

  // ── feeding ─────────────────────────────────────────────────────────────────
  const f = g?.feeding_guide ?? {}
  if (words(f.diet_type) < 3) err('feeding_guide.diet_type', 'needs 3+ words')
  if (words(f.frequency) < 3) err('feeding_guide.frequency', 'needs 3+ words')
  if (words(f.portion) < 10) err('feeding_guide.portion', 'needs 10+ words')
  if (words(f.staple) < 15) err('feeding_guide.staple', 'needs 15+ words')
  if (!Array.isArray(f.treats) || f.treats.length < 3) err('feeding_guide.treats', 'needs 3+ items')
  if (!Array.isArray(f.avoid) || f.avoid.length < 2) err('feeding_guide.avoid', 'needs 2+ items')
  if (words(f.fasting) < 8) err('feeding_guide.fasting', 'needs 8+ words')

  // ── tank mates ──────────────────────────────────────────────────────────────
  const m = g?.tank_mates ?? {}
  if (!Array.isArray(m.compatible) || m.compatible.length < 4) err('tank_mates.compatible', 'needs 4+ items')
  if (!Array.isArray(m.incompatible) || m.incompatible.length < 3) err('tank_mates.incompatible', 'needs 3+ items')
  if (words(m.notes) < 40) err('tank_mates.notes', 'needs 40+ words')
  if (!isNum(m.min_tank_for_community)) err('tank_mates.min_tank_for_community', 'required, number > 0')

  // ── diseases ────────────────────────────────────────────────────────────────
  const d = g?.common_diseases
  if (!Array.isArray(d) || d.length < 3) err('common_diseases', 'needs 3+ entries')
  else d.forEach((item, i) => {
    if (!isText(item?.name)) err('common_diseases[' + i + '].name', 'required')
    if (words(item?.symptoms) < 10) err('common_diseases[' + i + '].symptoms', 'needs 10+ words')
    if (words(item?.cause) < 10) err('common_diseases[' + i + '].cause', 'needs 10+ words')
    if (words(item?.treatment) < 25) err('common_diseases[' + i + '].treatment', 'needs 25+ words')
  })

  // ── breeding ────────────────────────────────────────────────────────────────
  const b = g?.breeding ?? {}
  if (words(b.difficulty) < 2) err('breeding.difficulty', 'needs 2+ words')
  if (words(b.process) < 40) err('breeding.process', 'needs 40+ words')
  if (words(b.separation) < 10) err('breeding.separation', 'needs 10+ words')
  if (words(b.egg_care) < 15) err('breeding.egg_care', 'needs 15+ words')
  if (words(b.fry_care) < 20) err('breeding.fry_care', 'needs 20+ words')
  if (words(b.setup) < 15) err('breeding.setup', 'needs 15+ words')

  // ── maintenance / mistakes ──────────────────────────────────────────────────
  if (words(g?.maintenance_schedule) < 40) err('maintenance_schedule', 'needs 40+ words')
  if (!Array.isArray(g?.common_mistakes) || g.common_mistakes.length < 4) err('common_mistakes', 'needs 4+ items')
  else g.common_mistakes.forEach((item, i) => {
    if (words(item) < 6) err('common_mistakes[' + i + ']', 'needs 6+ words')
  })

  // ── FAQ ─────────────────────────────────────────────────────────────────────
  const faq = g?.faq
  if (!Array.isArray(faq) || faq.length < 5) err('faq', 'needs 5+ questions')
  else faq.forEach((item, i) => {
    if (words(item?.q) < 5) err('faq[' + i + '].q', 'needs 5+ words')
    if (words(item?.a) < 40) err('faq[' + i + '].a', 'needs 40+ words')
  })

  const total = collectText(g).reduce((sum, s) => sum + words(s), 0)
  if (total < MIN_TOTAL_WORDS) err('(total)', 'needs ' + MIN_TOTAL_WORDS + '+ words, has ' + total)

  return {
    ok: errors.length === 0,
    errors,
    words: total,
    counts: {
      diseases: d?.length ?? 0,
      faq: faq?.length ?? 0,
      mistakes: g?.common_mistakes?.length ?? 0,
      mates: m?.compatible?.length ?? 0,
    },
  }
}

/** Every string in the object, for the total word count. */
export function collectText(value) {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(collectText)
  if (value && typeof value === 'object') return Object.values(value).flatMap(collectText)
  return []
}

/** Skeleton for a new species — fails validation until every block is written. */
export function emptyTemplate(slug) {
  return {
    slug,
    meta_title: 'TODO',
    meta_description: 'TODO',
    tank_setup: {
      min_size_liters: 0,
      min_size_gallons: 0,
      substrate: 'TODO',
      plants: 'TODO',
      decor: 'TODO',
      filtration: 'TODO',
      lighting: 'TODO',
      lid: 'TODO',
    },
    feeding_guide: {
      diet_type: 'TODO',
      frequency: 'TODO',
      portion: 'TODO',
      staple: 'TODO',
      treats: [],
      avoid: [],
      fasting: 'TODO',
    },
    tank_mates: {
      compatible: [],
      incompatible: [],
      notes: 'TODO',
      min_tank_for_community: 0,
    },
    common_diseases: [{ name: 'TODO', symptoms: 'TODO', cause: 'TODO', treatment: 'TODO' }],
    breeding: {
      difficulty: 'TODO',
      process: 'TODO',
      separation: 'TODO',
      egg_care: 'TODO',
      fry_care: 'TODO',
      setup: 'TODO',
    },
    maintenance_schedule: 'TODO',
    common_mistakes: ['TODO'],
    faq: [{ q: 'TODO', a: 'TODO' }],
  }
}
