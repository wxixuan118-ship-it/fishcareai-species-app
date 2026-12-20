type Cause = {
  title?: string | null
}

type FishHealthMetaInput = {
  subject: string
  causes?: Cause[] | null
  treatmentStepCount?: number
}

const MAX_DESCRIPTION_LENGTH = 160
const MAX_TITLE_LENGTH = 60

const BRAND_SUFFIX = /\s*[|\-–—:]\s*fishcare\s*ai\s*$/i
// Pre-2026-09-20 generator wrote "<Problem> in <Fish>? Causes & Fast Fixes" into DB columns;
// ignore those legacy values so untouched rows keep the search-led formula below.
const LEGACY_DB_TITLE = /\bin\s+.+\?\s*Causes\s*&\s*(?:Fast\s+)?Fixes$/i
const LEGACY_DB_DESC = /^.+\s+in\s+.+\s+is usually caused by\s+/i

// Stored titles of the form "Why Is My <Fish> <Symptom>? Causes & Solutions" only
// read as English when the symptom is a verb or adjective ("Not Eating", "Missing
// Scales"). These are the noun symptoms, where the question is broken ("Why Is My
// Guppy Fin Rot?"); they are shown as "<Fish> <Symptom>: Causes & Treatment".
const NOUN_SYMPTOMS = [
  'Fin Rot', 'Cloudy Eyes', 'Black Spots', 'White Spots \\(Ich\\)', 'Spots on Fins',
  'Sunken Belly', 'Rapid Breathing', 'Fuzzy White Growth', 'Clamped Fins',
  'Torn or Ragged Fins', 'Pale or Faded Color', 'Red Streaks on Body',
  'Excess Mucus Coating', 'Bulging Eyes \\(Popeye\\)',
]
const BROKEN_QUESTION_TITLE = new RegExp(
  `^Why Is My (.+ (?:${NOUN_SYMPTOMS.join('|')}))\\? Causes & Solutions$`, 'i',
)

function clean(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

export function stripBrand(title: string): string {
  let out = clean(title)
  while (BRAND_SUFFIX.test(out)) out = out.replace(BRAND_SUFFIX, '')
  return out.trim()
}

export interface HealthMetaOverride {
  title: string
  heading?: string
  description?: string
  introLead?: string
}

/**
 * Per-slug metadata overrides (following SPECIES_META_OVERRIDES in species-meta.ts).
 * Wins over both DB columns and the formula so calibrated titles ship with code.
 */
export const HEALTH_META_OVERRIDES: Record<string, HealthMetaOverride> = {
  // 2026-12-05: searchers type "dojo loach skinny" / "dojo loach skinny disease"
  // rather than "weather loach sunken belly" (see reports/weather-loach-plan-2026-11-03.md).
  'weather-loach-sunken-belly': {
    title: 'Dojo Loach Skinny or Sunken Belly: Skinny Disease?',
    heading: 'Dojo Loach Skinny or Sunken Belly: Skinny Disease?',
    description:
      'A skinny or sunken-bellied dojo loach (weather loach) usually points to internal parasites ("skinny disease") or food competition. Diagnosis and fixes.',
    introLead:
      'A dojo loach (also sold as a weather loach) looking skinny or developing a sunken belly is often a sign of internal parasites — commonly called loach skinny disease — or being outcompeted at feeding time.',
  },
}

function clipAtWord(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value

  const clipped = value.slice(0, Math.max(0, maxLength + 1)).trimEnd()
  const lastSpace = clipped.lastIndexOf(' ')
  return (lastSpace > 0 ? clipped.slice(0, lastSpace) : clipped).replace(/[,:;.-]+$/, '')
}

function titleCase(value: string): string {
  return value
    .split(' ')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ')
}

/**
 * The phrase people actually type: species name followed by the short problem
 * slug ("Neon Tetra Hiding", "Guppy Pale Color"). The URL is built from the same
 * two slugs, so this is the one phrase that can sit in the title, H1, headings
 * and slug at once.
 */
export function buildSearchPhrase(fishName: string, problemSlug: string): string {
  return clean(`${fishName} ${titleCase(problemSlug.replace(/-/g, ' '))}`)
}

/**
 * The subject every heading names. Keep the full editorial problem name when
 * it starts with the search phrase ("Hiding Constantly" for "hiding"), so the
 * phrase stays contiguous; otherwise fall back to the short form ("Torn Fins"
 * rather than "Torn or Ragged Fins", which splits the phrase).
 */
export function buildSubject(fishName: string, problemSlug: string, problemName: string): string {
  const short = titleCase(problemSlug.replace(/-/g, ' '))
  const full = clean(problemName)
  const useFull = full.toLowerCase().startsWith(short.toLowerCase())
  return clean(`${fishName} ${useFull ? full : short}`)
}

/**
 * Lead with the subject — that is the query — and let the promise trail. Long
 * species and problem names push past the SERP limit, so fall back to tighter
 * phrasings, and finally to the short search phrase alone.
 */
export function buildFishHealthTitle(subject: string, searchPhrase: string): string {
  const variants = [
    `${subject}? Causes & Fast Fixes`,
    `${subject}: Causes & Fixes`,
    `${searchPhrase}? Causes & Fast Fixes`,
    `${searchPhrase}: Causes & Fixes`,
    searchPhrase,
  ]

  return variants.find((variant) => variant.length <= MAX_TITLE_LENGTH) ?? variants[variants.length - 1]
}

export function buildFishHealthDescription({
  subject,
  causes,
  treatmentStepCount = 3,
}: FishHealthMetaInput): string {
  const steps = Math.max(3, treatmentStepCount)
  const suffix = ` Follow ${steps} fixes; see a fish vet if it persists or worsens.`
  const lead = `${subject} is usually caused by `
  const fallbackCause = 'stress or poor water quality'
  const rawCause = clean(causes?.[0]?.title || fallbackCause).replace(/[.!?]+$/, '').toLowerCase()
  const causeBudget = MAX_DESCRIPTION_LENGTH - lead.length - suffix.length - 1
  const cause = clipAtWord(rawCause, Math.max(12, causeBudget)) || fallbackCause

  return `${lead}${cause}.${suffix}`
}

/** The DB title when it fits the SERP limit and isn't legacy text, grammar-fixed; else undefined. */
function usableStoredTitle(metaTitle: string | null | undefined): string | undefined {
  const stored = metaTitle ? stripBrand(metaTitle) : ''
  if (!stored || stored.length > MAX_TITLE_LENGTH || LEGACY_DB_TITLE.test(stored)) return undefined
  return stored.replace(BROKEN_QUESTION_TITLE, '$1: Causes & Treatment')
}

export function resolveFishHealthTitle(
  slug: string,
  metaTitle: string | null | undefined,
  subject: string,
  searchPhrase: string,
): string {
  const override = HEALTH_META_OVERRIDES[slug]
  if (override?.title) return override.title

  const stored = usableStoredTitle(metaTitle)
  if (stored) return stored

  return buildFishHealthTitle(subject, searchPhrase)
}

export function resolveFishHealthHeading(
  slug: string,
  metaTitle: string | null | undefined,
): string | undefined {
  const override = HEALTH_META_OVERRIDES[slug]
  if (override?.heading) return override.heading
  if (override?.title) return override.title

  const stored = usableStoredTitle(metaTitle)
  if (stored) return stored

  return undefined
}

export function resolveFishHealthDescription(
  slug: string,
  metaDescription: string | null | undefined,
  input: FishHealthMetaInput,
): string {
  const override = HEALTH_META_OVERRIDES[slug]
  if (override?.description) return override.description

  const stored = metaDescription ? clean(metaDescription) : ''
  if (stored && stored.length <= MAX_DESCRIPTION_LENGTH && !LEGACY_DB_DESC.test(stored)) {
    return stored
  }

  return buildFishHealthDescription(input)
}
