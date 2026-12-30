import { mergedSymptomHub } from './health-merge'

// Health pages that were merged into static guides on the main site.
// nginx on www.fishcareai.com 301s these URLs before they reach this app; the
// helpers below keep the app from linking to them or listing them in sitemaps,
// and the page routes redirect too in case a request arrives directly.
//
// 2026-10-08: clownfish — 150 symptom pages + 5 species health hubs merged into
// /aquarium-fish-diseases/<species>-clownfish-diseases/ (true percula → percula);
// since 2026-12-30 into /aquarium-fish-diseases/clownfish/.

const CLOWNFISH_SPECIES = '(?:true-)?(percula|ocellaris|tomato|maroon)-clownfish'
const CLOWNFISH_FISH = new RegExp(`^${CLOWNFISH_SPECIES}$`)
const CLOWNFISH_PAGE = new RegExp(`^${CLOWNFISH_SPECIES}-([a-z-]+)$`)

// 2026-12-30: the four species guides were merged into the one clownfish
// disease guide, so every clownfish health URL now points there. Breathing
// symptoms go to its gill section, the rest to the symptom list.
const CLOWNFISH_GUIDE = '/aquarium-fish-diseases/clownfish/'
const CLOWNFISH_BREATHING = new Set(['gasping', 'rapid-breathing', 'coughing'])

// 2026-10-30: single symptom pages merged into main-site cluster guides (nginx 301s them).
const MERGED_HEALTH: Record<string, string> = {
  'goldfish-pale-color': '/guides/goldfish-care/spots-colour/',
  'oscar-swimming-sideways': '/guides/oscar-fish-care/swimming-problems/',
  // nginx 301s these too; listed here so the app stops linking and listing them.
  'oscar-not-eating': '/guides/oscar-fish-care/not-eating/',
  // 2026-12-11: split "oscar white spots" with the hand-written guide.
  'oscar-white-spots': '/guides/oscar-fish-care/white-spots/',
  'weather-fish-floating': '/fish-health/fish/weather-loach',
}

// Care guides nginx 301s to a main-site /guides/ page.
const MERGED_CARE_GUIDES: Record<string, string> = {
  'betta-fish': '/guides/betta-fish-care/',
}

// 2026-12-10: three species sit in the DB twice under two spellings of the same
// fish (same scientific name, two full sets of profile + health pages). The
// content scan found each pair to be the other's closest page on every symptom.
// The spelling the compatibility hubs, /wiki/ redirects and search clicks
// already use is kept; the other one 301s to it (middleware.ts) and drops out
// of sitemaps, listings and internal links.
export const SPECIES_ALIASES: Record<string, string> = {
  'boesemans-rainbowfish': 'bosemans-rainbowfish', // Melanotaenia boesemani
  'sterbas-cory': 'sterbai-cory', // Corydoras sterbai
  'pacific-blue-tang': 'blue-tang', // Paracanthurus hepatus
  // 2026-12-30 content pruning, tier B: four more pairs of the same kind.
  'x-ray-tetra': 'pristella-tetra', // Pristella maxillaris
  'forktail-blue-eye': 'forktail-rainbowfish', // Pseudomugil furcatus
  'rachows-notho': 'rachov-notho', // Nothobranchius rachovii
  'true-percula-clownfish': 'percula-clownfish', // Amphiprion percula
}
const ALIAS_SLUGS = Object.keys(SPECIES_ALIASES)
export const ALIAS_SPECIES_SLUGS: readonly string[] = ALIAS_SLUGS

/** The kept slug for a duplicate species row, or null. */
export const speciesAlias = (slug: string): string | null => SPECIES_ALIASES[slug] ?? null

/** /species/<kept> for a duplicate species profile, or null. */
export const aliasSpeciesUrl = (slug: string): string | null =>
  SPECIES_ALIASES[slug] ? `/species/${SPECIES_ALIASES[slug]}` : null

/** /fish-health/fish/<kept> for a duplicate species health hub, or null. */
export const aliasFishUrl = (fishSlug: string): string | null =>
  SPECIES_ALIASES[fishSlug] && !CLOWNFISH_FISH.test(fishSlug)
    ? `/fish-health/fish/${SPECIES_ALIASES[fishSlug]}`
    : null

// Symptom pages that exist only under the dropped spelling: the kept species
// has no page of its own for them, so they go to its hub.
const ALIAS_NO_COUNTERPART = new Set(['blue-tang-floating'])

// Symptom pages of a dropped spelling that stay live at their own URL: the kept
// species' page for the symptom was already merged away, and these were not on
// the approved 2026-12-30 merge list.
const ALIAS_KEPT_PAGES = new Set([
  'x-ray-tetra-coughing',
  'x-ray-tetra-jumping',
  'x-ray-tetra-white-spots',
  'forktail-blue-eye-floating',
])

/**
 * New URL for /fish-health/<dropped-species>-<symptom>: the same symptom page
 * of the kept species, or its hub when that page is merged, retired or missing.
 * Resolved in one hop so no alias URL ever redirects to another redirect.
 */
export function aliasHealthUrl(slug: string): string | null {
  if (ALIAS_KEPT_PAGES.has(slug)) return null
  // Clownfish pages, "true percula" included, live in the main-site guide.
  if (CLOWNFISH_PAGE.test(slug)) return null
  for (const alias of ALIAS_SLUGS) {
    if (!slug.startsWith(alias + '-')) continue
    const kept = SPECIES_ALIASES[alias]
    const target = `${kept}-${slug.slice(alias.length + 1)}`
    const hub = `/fish-health/fish/${kept}`
    if (ALIAS_NO_COUNTERPART.has(target) || RETIRED_HEALTH.has(target)) return hub
    return MERGED_HEALTH[target] ?? mergedSymptomHub(target) ?? `/fish-health/${target}`
  }
  return null
}

/** Main-site URL that replaced /species/<slug>/care-guide, or null if the guide still lives here. */
export const consolidatedCareGuideUrl = (slug: string): string | null => MERGED_CARE_GUIDES[slug] ?? null
// 2026-11-30: care-guide content renders inside the species profile and
// /species/<slug>/care-guide 308s there, so link straight at the profile.
export const careGuideHref = (slug: string) => consolidatedCareGuideUrl(slug) ?? `/species/${slug}`

/** New URL for a merged /fish-health/<slug> page, or null if it still lives here. */
export function consolidatedHealthUrl(slug: string): string | null {
  if (MERGED_HEALTH[slug]) return MERGED_HEALTH[slug]
  // Before the generic merge: a merged alias slug must not go to the alias hub.
  const alias = aliasHealthUrl(slug)
  if (alias) return alias
  // 2026-11-30: generic symptom pages fold into the species hub (flag-gated).
  const genericHub = mergedSymptomHub(slug)
  if (genericHub) return genericHub
  const m = CLOWNFISH_PAGE.exec(slug)
  if (!m) return null
  return CLOWNFISH_GUIDE + (CLOWNFISH_BREATHING.has(m[2]) ? '#gills' : '#symptoms')
}

/** New URL for a merged /fish-health/fish/<slug> listing, or null if it still lives here. */
export function consolidatedFishUrl(fishSlug: string): string | null {
  const alias = aliasFishUrl(fishSlug)
  if (alias) return alias
  return CLOWNFISH_FISH.test(fishSlug) ? CLOWNFISH_GUIDE : null
}

// 2026-10-30: 60 template symptom pages Google crawled and declined to index
// (GSC "Crawled - currently not indexed", see reports/gsc-crawled-not-indexed-2026-10-30.csv
// on the main site). Low-demand species x symptom combinations with no cluster
// page to merge into, so they are retired outright rather than redirected:
// lib/fish-health.ts stops serving and listing them and the routes 404.
export const RETIRED_HEALTH_SLUGS: readonly string[] = [
  'adolfo-cory-aggressive',
  'arc-eye-hawkfish-clamped-fins',
  'asian-stone-catfish-jumping',
  'betta-imbellis-pale-color',
  'black-ruby-barb-coughing',
  'black-skirt-tetra-floating',
  'blue-danio-losing-color',
  'bolivian-ram-red-streaks',
  'celestial-pearl-danio-white-spots',
  'checkerboard-cichlid-coughing',
  'checkered-barb-hiding',
  'chocolate-gourami-not-eating',
  'cockatoo-cichlid-fuzzy-growth',
  'denison-barb-curled-body',
  'electric-yellow-cichlid-clamped-fins',
  'elephant-nose-fish-swimming-sideways',
  'emerald-catfish-fuzzy-growth',
  'endlers-livebearer-bulging-eyes',
  'endlers-livebearer-sunken-belly',
  'fairy-cichlid-red-streaks',
  'fairy-cichlid-rubbing',
  'figure-eight-puffer-coughing',
  'figure-eight-puffer-mucus-coating',
  'flame-angelfish-fin-rot',
  'four-eyed-fish-red-streaks',
  'french-angelfish-bloated',
  'garnet-tetra-swimming-sideways',
  'german-blue-ram-curled-body',
  'horseface-loach-black-spots',
  'jewel-cichlid-rubbing',
  'julidochromis-spots-on-fins',
  'kissing-gourami-rubbing',
  'neon-rainbowfish-aggressive',
  'odessa-barb-white-spots',
  'ornate-bichir-bulging-eyes',
  'pacific-blue-tang-pale-color',
  'peacock-bass-not-eating',
  'peacock-cichlid-red-streaks',
  'peacock-spiny-eel-jumping',
  'porcupine-puffer-lethargic',
  'pristella-tetra-white-spots',
  'rainbow-shark-losing-color',
  'red-bellied-piranha-sinking',
  'red-empress-cichlid-hiding',
  'royal-gramma-losing-color',
  'rummy-nose-tetra-sunken-belly',
  'salt-and-pepper-cory-not-eating',
  'siamese-algae-eater-curled-body',
  'silver-arowana-sunken-belly',
  'silver-dollar-pale-color',
  'snowflake-moray-aggressive',
  'snowflake-moray-lethargic',
  'spanish-hogfish-spots-on-fins',
  'striped-headstander-fuzzy-growth',
  'striped-panchax-coughing',
  'swordtail-torn-fins',
  'tinfoil-barb-floating',
  'tinfoil-barb-mucus-coating',
  'turquoise-rainbowfish-gasping',
  'venustus-cichlid-pale-color',
  // 2026-11-01: GSC "Discovered - currently not indexed" (reports/gsc-discovered-not-indexed-2026-11-01.csv
  // on the main site). Same cold-tail pattern: ~700-word template pages for species with no
  // /aquarium-fish-diseases/ hub to merge into. variatus-platy-pale-color is here despite the
  // species being common — the page itself drew 11 impressions and 1 click in 3 months.
  'threadfin-rainbowfish-losing-color',
  'tropheus-cichlid-sinking',
  'turquoise-rainbowfish-floating',
  'upside-down-catfish-bloated',
  'variatus-platy-pale-color',
  'venustus-cichlid-sinking',
  'watchman-goby-rubbing',
  'zebra-pleco-bulging-eyes',
  // 2026-12-05: GSC "Discovered - currently not indexed" — zero autocomplete demand
  // under both "weather loach" and "dojo loach" (see reports/weather-loach-plan-2026-11-03.md).
  'weather-loach-fuzzy-growth',
]

const RETIRED_HEALTH = new Set(RETIRED_HEALTH_SLUGS)

/** true when /fish-health/<slug> was retired with no replacement — serve 404, never link. */
export const isRetiredHealth = (slug: string): boolean => RETIRED_HEALTH.has(slug)

/** true when this app must neither serve nor link /fish-health/<slug> (merged or retired). */
export const healthSlugIsGone = (slug: string): boolean =>
  isRetiredHealth(slug) || consolidatedHealthUrl(slug) !== null

export const healthHref = (slug: string) => consolidatedHealthUrl(slug) ?? `/fish-health/${slug}`
export const fishHealthHref = (fishSlug: string) => consolidatedFishUrl(fishSlug) ?? `/fish-health/fish/${fishSlug}`
