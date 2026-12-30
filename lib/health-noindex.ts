// Content pruning, round 2 (2026-12-30).
//
// Template symptom pages with 0 clicks and fewer than 50 impressions in Google
// Search Console over 2026-09-29 → 12-28. They stay live (200) and linked, but
// carry `noindex, follow` and leave the sitemap. Do not block them in
// robots.txt: Google has to crawl the page to see the noindex.
//
// The list is explicit. To bring a page back (for example after a hand
// rewrite), delete its slug from noindex-symptoms.json.

import NOINDEX_SLUGS from './noindex-symptoms.json'

const NOINDEX = new Set(NOINDEX_SLUGS as string[])

/** true when this symptom page should be kept out of search indexes. */
export function isNoindexHealthPage(slug: string): boolean {
  return NOINDEX.has(slug)
}
