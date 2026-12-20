import { articleFor } from '@/lib/article'

const MAX_TITLE_LENGTH = 60

/**
 * Matches a trailing brand suffix in any of the spellings that have made it
 * into the database ("| FishCare AI", "- FishCareAI", "– Fishcare Ai", ...).
 */
const BRAND_SUFFIX = /\s*[|\-–—:]\s*fishcare\s*ai\s*$/i

function clean(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

/**
 * The root layout appends " | FishCare AI" to every non-absolute title, so a
 * page title must never carry its own brand suffix or it is rendered twice.
 * Editor-supplied meta_title values often do, sometimes more than once.
 */
export function stripBrand(title: string): string {
  let out = clean(title)
  while (BRAND_SUFFIX.test(out)) out = out.replace(BRAND_SUFFIX, '')
  return out.trim()
}

/**
 * Picks the richest title variant that still fits the SERP limit, keeping the
 * common name — the term people actually search — at the front.
 */
export function buildSpeciesTitle(commonName: string, scientificName?: string | null): string {
  const common = clean(commonName)
  const scientific = scientificName ? clean(scientificName) : ''
  const variants = [
    scientific ? `${common} (${scientific}) — Species Profile` : '',
    `${common} — Species Profile & Care Facts`,
    `${common} — Species Profile`,
    common,
  ].filter(Boolean)

  return variants.find((variant) => variant.length <= MAX_TITLE_LENGTH) ?? common
}

/** Stored titles shorter than this ("Lemon Tetra Care Guide") are too thin to keep as-is. */
const MIN_STORED_TITLE = 35

/**
 * Uses an editor's meta_title when it is a useful length, but never lets a
 * stored brand suffix or an over-long value through. Short "<Name> Care Guide"
 * titles are extended with what the profile actually covers. Species whose
 * care guide lives on the main site keep the "species profile" intent so the
 * two pages don't compete for the same query (pass hasMainSiteGuide).
 */
export function resolveSpeciesTitle(
  metaTitle: string | null | undefined,
  commonName: string,
  scientificName?: string | null,
  hasMainSiteGuide = false,
): string {
  const stored = metaTitle ? stripBrand(metaTitle) : ''
  if (stored && stored.length >= MIN_STORED_TITLE && stored.length <= MAX_TITLE_LENGTH) return stored
  if (hasMainSiteGuide) return buildSpeciesTitle(commonName, scientificName)
  // A short title that isn't the generic "<Name> Care Guide" was written on purpose; keep it.
  if (stored && stored.length <= MAX_TITLE_LENGTH && !/care guide$/i.test(stored)) return stored
  const common = clean(commonName)
  const variants = [
    `${common} Care Guide: Tank Size, Water & Behavior`,
    `${common} Care Guide: Tank Size & Water`,
    `${common} Care: Tank Size & Water`,
  ]
  return variants.find((v) => v.length <= MAX_TITLE_LENGTH) ?? buildSpeciesTitle(commonName, scientificName)
}

// ── Data-driven description + FAQ ────────────────────────────────────────────
// Built only from the species row (size, tank, water, lifespan, temperament),
// so every sentence is specific to the fish and nothing is invented.

type Row = {
  common_name: string
  scientific_name?: string | null
  physical?: unknown
  behavior?: unknown
  environment?: unknown
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const str = (v: unknown) =>
  typeof v === 'string' ? clean(v).replace(/\.$/, '').replace(/(\d)\s*-\s*(\d)/g, '$1–$2') : ''
/** "a" or "an" before a name. */
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1])

/** The DB stores some sizes as bare numbers ("4-6"); those are centimetres. */
function withUnit(raw: string, unit: string, unitRx: RegExp): string {
  return !raw || unitRx.test(raw) ? raw : `${raw} ${unit}`
}

function facts(sp: Row) {
  const p = (sp.physical ?? {}) as Record<string, unknown>
  const b = (sp.behavior ?? {}) as Record<string, unknown>
  const e = (sp.environment ?? {}) as Record<string, unknown>
  const tMin = num(e.temp_min_c), tMax = num(e.temp_max_c)
  const phMin = num(e.ph_min), phMax = num(e.ph_max)
  const tank = num(e.min_tank_liters)
  return {
    size: withUnit(str(p.size_cm), 'cm', /(cm|mm|inch|in\b|feet|ft|\dm\b|metre|meter)/i),
    lifespan: withUnit(str(p.lifespan_years), 'years', /(year|yr|month)/i),
    temperament: str(b.temperament),
    schooling: b.schooling === true,
    aggression: str(b.aggression_level),
    temp: tMin !== null && tMax !== null && tMin > 0 && tMax >= tMin ? { min: tMin, max: tMax } : null,
    ph: phMin !== null && phMax !== null && phMin > 0 && phMax >= phMin ? { min: phMin, max: phMax } : null,
    hardness: str(e.hardness_dgh),
    tank: tank !== null && tank > 0 ? { l: Math.round(tank), gal: Math.max(1, Math.round(tank / 3.785)) } : null,
  }
}

const f = (c: number) => Math.round((c * 9) / 5 + 32)

/** 120–160 character description from the species row; null when the row is too sparse. */
export function buildSpeciesDescription(sp: Row, profileIntent = false): string | null {
  const x = facts(sp)
  const name = clean(sp.common_name)
  const sci = sp.scientific_name ? ` (${clean(sp.scientific_name)})` : ''
  const parts: string[] = []
  if (x.size) parts.push(`adult size ${x.size}`)
  if (x.tank) parts.push(`${x.tank.l} L (${x.tank.gal} gal) minimum tank`)
  if (x.temp) parts.push(`${x.temp.min}–${x.temp.max} °C`)
  if (x.ph) parts.push(`pH ${x.ph.min}–${x.ph.max}`)
  if (parts.length < 2) return null
  const tails = [
    '. Covers habitat, behavior, water care and health.',
    '. Covers habitat, behavior and water care.',
    '.',
  ]
  for (let keep = parts.length; keep >= 2; keep--) {
    for (const withSci of [true, false]) {
      const head = `${name}${withSci ? sci : ''} ${profileIntent ? 'species profile' : 'care'}: ${parts.slice(0, keep).join(', ')}`
      for (const tail of tails) {
        const d = head + tail
        if (d.length <= 160) return d
      }
    }
  }
  return null
}

/** Stored descriptions shorter than this are replaced by the data-driven one. */
const MIN_STORED_DESCRIPTION = 110

export function resolveSpeciesDescription(stored: string | null | undefined, sp: Row, profileIntent = false): string {
  const s = stored ? clean(stored) : ''
  if (s.length >= MIN_STORED_DESCRIPTION) return s
  const fallback = `${clean(sp.common_name)} species profile: classification, natural habitat, water requirements, behavior and care overview.`
  return [buildSpeciesDescription(sp, profileIntent) ?? '', fallback, s].reduce((a, b) => (b.length > a.length ? b : a))
}

/** Questions answered straight from the species row; [] when fewer than 3 can be answered. */
export function speciesDataFaq(sp: Row): { q: string; a: string }[] {
  const x = facts(sp)
  const name = clean(sp.common_name)
  const out: { q: string; a: string }[] = []
  if (x.size) {
    out.push({ q: `How big does ${articleFor(name)} ${name} get?`,
      a: `Adults usually reach about ${x.size}. Plan the tank and tank mates for that adult size, not the size sold in shops.` })
  }
  if (x.tank) {
    out.push({ q: `What size tank does ${articleFor(name)} ${name} need?`,
      a: `The minimum usually quoted is ${x.tank.l} litres (about ${x.tank.gal} US gallons) for one adult. ${x.schooling ? 'It is a schooling fish, so plan well above that for the group it should live in.' : 'Treat that as a floor, not a target.'}` })
  }
  if (x.temp || x.ph) {
    const bits: string[] = [
      x.temp ? `a steady ${x.temp.min}–${x.temp.max} °C (${f(x.temp.min)}–${f(x.temp.max)} °F)` : '',
      x.ph ? `a pH of ${x.ph.min}–${x.ph.max}` : '',
      x.hardness ? `hardness around ${x.hardness}` : '',
    ].filter(Boolean)
    out.push({ q: `What water conditions does ${articleFor(name)} ${name} need?`,
      a: `Keep it at ${list(bits)}. Ammonia and nitrite should always read zero, and stability matters more than hitting an exact number.` })
  }
  if (x.lifespan) {
    out.push({ q: `How long does ${articleFor(name)} ${name} live?`,
      a: `With good care, ${articleFor(name)} ${name} typically lives ${x.lifespan}. Stable water and the right tank size are the biggest factors.` })
  }
  if (x.temperament) {
    const t = x.temperament.length <= 40 ? `It is generally described as ${x.temperament.toLowerCase()}.` : `${x.temperament}.`
    const school = x.schooling ? ' It is a schooling fish and does best kept in a group of its own kind.' : ''
    out.push({ q: `Is the ${name} aggressive?`, a: t + school })
  }
  return out.length >= 3 ? out : []
}

/**
 * Per-slug metadata that wins over the database. Used when a profile's stored
 * meta_title competes with a main-site care guide for the same query: the
 * profile keeps the "species profile" intent and leaves "care" to the guide.
 */
export const SPECIES_META_OVERRIDES: Record<string, { title: string; description: string }> = {
  angelfish: {
    title: 'Freshwater Angelfish Species Profile',
    description:
      'Freshwater angelfish (Pterophyllum scalare) species profile: classification, Amazon habitat, wild and captive-bred forms, adult size, behavior and water ranges.',
  },
}
