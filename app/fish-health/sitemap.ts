import type { MetadataRoute } from 'next'
import sql from '@/lib/db'
import { consolidatedHealthUrl, consolidatedFishUrl, RETIRED_HEALTH_SLUGS } from '@/lib/consolidated'
import { rewriteUpdatedDates } from '@/lib/health-rewrites'
import { isNoindexHealthPage } from '@/lib/health-noindex'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fishcareai.com'

export const dynamic = 'force-dynamic'

const RETIRED = RETIRED_HEALTH_SLUGS as string[]

/** The later of two dates; undefined when neither is known (no lastmod beats a made-up one). */
function latest(a: Date | null | undefined, b: Date | null | undefined): Date | undefined {
  if (a && b) return a > b ? a : b
  return a ?? b ?? undefined
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [healthRows, speciesRows, rewrites] = await Promise.all([
    sql<{ slug: string; updated_at: Date | null; fish_slug: string | null }[]>`
      SELECT fhc.slug, fhc.updated_at, s.slug AS fish_slug
      FROM fish_health_content fhc
      LEFT JOIN species s ON fhc.fish_id = s.id
      WHERE fhc.published = true AND fhc.slug <> ALL(${RETIRED})
      ORDER BY fhc.slug
    `,
    sql<{ slug: string; updated_at: Date | null }[]>`
      SELECT DISTINCT s.slug, s.updated_at
      FROM fish_health_content fhc
      JOIN species s ON fhc.fish_id = s.id
      WHERE fhc.published = true AND s.published = true
        AND fhc.slug <> ALL(${RETIRED})
    `,
    rewriteUpdatedDates(),
  ])

  // 2026-12-10: a hand rewrite (content/health-rewrites) changes the page but
  // not its DB row, so lastmod is the later of the two. A species hub lists
  // its symptom pages, so it takes the newest date among them as well.
  const newestPerFish = new Map<string, Date>()
  const healthUrls: MetadataRoute.Sitemap = []
  for (const r of healthRows) {
    if (consolidatedHealthUrl(r.slug)) continue
    const lastModified = latest(r.updated_at, rewrites.get(r.slug))
    if (r.fish_slug && lastModified) {
      const prev = newestPerFish.get(r.fish_slug)
      if (!prev || lastModified > prev) newestPerFish.set(r.fish_slug, lastModified)
    }
    if (isNoindexHealthPage(r.slug)) continue
    healthUrls.push({
      url: `${SITE_URL}/fish-health/${r.slug}`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.85,
    })
  }

  const fishListingUrls: MetadataRoute.Sitemap = speciesRows.filter((r) => !consolidatedFishUrl(r.slug)).map((r) => ({
    url: `${SITE_URL}/fish-health/fish/${r.slug}`,
    lastModified: latest(r.updated_at, newestPerFish.get(r.slug)),
    changeFrequency: 'monthly',
    priority: 0.75,
  }))

  return [
    // The /fish-health hub is served by this app and was in no sitemap.
    { url: `${SITE_URL}/fish-health`, changeFrequency: 'weekly', priority: 0.9 },
    ...fishListingUrls,
    ...healthUrls,
  ]
}
