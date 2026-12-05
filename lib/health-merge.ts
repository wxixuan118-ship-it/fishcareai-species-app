// Generic-symptom merge (2026-11-30).
//
// 12 of the 30 symptom families read the same across species — same template,
// fish name swapped — which is the pattern AdSense reviewers call low value /
// scaled content. The slugs in merged-symptoms.json are folded into their
// species hub: the leaf URL 301s there, the hub answers the symptom inline, and
// the URL leaves the sitemap.
//
// The list is explicit, not rule-derived: the 958 pages in these same families
// that drew at least one click in the 90-day GSC window (2026-09-01 → 11-29)
// must keep their own URL. Regenerate with:
//   node adsense-audit/fetch-gsc-pages.mjs --days 90 --out gsc.csv
//   node adsense-audit/apply-gsc-keep.mjs --gsc gsc.csv --out adsense-audit/merge-list-final.csv
// then rebuild lib/merged-symptoms.json from the keep=merge rows.
//
// Gated by NEXT_PUBLIC_HEALTH_MERGE (enabled by default as of 2026-12-05 once
// hub-side sections landed; set NEXT_PUBLIC_HEALTH_MERGE=off to roll back).

import MERGED_SLUGS from './merged-symptoms.json'

const MERGED = new Set(MERGED_SLUGS as string[])

const FAMILIES = [
  'coughing',
  'darting',
  'hiding',
  'lethargic',
  'rubbing',
  'curled-body',
  'sinking',
  'floating',
  'clamped-fins',
  'swimming-sideways',
  'aggressive',
  'jumping',
] as const

const SORTED_FAMILIES = [...FAMILIES].sort((a, b) => b.length - a.length)

/**
 * true once the merge is live; sitemap, links and redirects all read this.
 * NEXT_PUBLIC_ so the value is inlined at build time on both the server and the
 * two client components that build health links — otherwise the client would
 * render old hrefs next to server-rendered hub hrefs (hydration mismatch).
 * Enabled by default; set NEXT_PUBLIC_HEALTH_MERGE=off and redeploy to roll back.
 */
export const HEALTH_MERGE_ENABLED = process.env.NEXT_PUBLIC_HEALTH_MERGE !== 'off'

/** The family a slug belongs to, or null. Independent of the flag. */
export function symptomFamily(slug: string): string | null {
  for (const family of SORTED_FAMILIES) {
    if (slug.length > family.length + 1 && slug.endsWith('-' + family)) return family
  }
  return null
}

/** true when this slug is on the merge list and the merge is switched on. */
export function isMergedSymptom(slug: string): boolean {
  return HEALTH_MERGE_ENABLED && MERGED.has(slug)
}

/**
 * Hub URL that replaces a generic-symptom page, or null when the page keeps
 * its own URL (not on the list, or the merge is off).
 */
export function mergedSymptomHub(slug: string): string | null {
  if (!isMergedSymptom(slug)) return null
  const family = symptomFamily(slug)
  if (!family) return null
  const species = slug.slice(0, -(family.length + 1))
  if (!species || species === 'fish') return null
  return `/fish-health/fish/${species}`
}
