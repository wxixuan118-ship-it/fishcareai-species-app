import type { MetadataRoute } from 'next'
import sql from '@/lib/db'
import { ALIAS_SPECIES_SLUGS } from '@/lib/consolidated'
import { STATIC_SPECIES_LASTMOD, STATIC_SPECIES_SLUGS } from '@/lib/static-species'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fishcareai.com'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // 2026-11-30: only the species profiles are listed. /species/<slug>/care-guide
  // 308s to the profile (the guide blocks render there), and a sitemap must not
  // list redirects.
  const speciesRows = await sql<{ slug: string; updated_at: Date | null }[]>`
    SELECT slug, updated_at
    FROM species WHERE published = true AND slug <> ALL(${ALIAS_SPECIES_SLUGS as string[]}) ORDER BY common_name
  `

  const encyclopediaUrls: MetadataRoute.Sitemap = speciesRows.map((r) => ({
    url: `${SITE_URL}/species/${r.slug}`,
    // No date is better than "now": a lastmod that changes on every fetch
    // teaches Google to ignore the field.
    lastModified: r.updated_at ?? undefined,
    changeFrequency: 'monthly',
    priority: 0.8,
  }))

  // The statically served profiles never pass through this app, so a missing or
  // unpublished DB row used to drop them from the sitemap even though nginx
  // returns 200 for them. Add whichever ones the query did not already cover.
  const listed = new Set(speciesRows.map((r) => r.slug))
  for (const slug of STATIC_SPECIES_SLUGS) {
    if (listed.has(slug)) continue
    encyclopediaUrls.push({
      url: `${SITE_URL}/species/${slug}`,
      lastModified: STATIC_SPECIES_LASTMOD,
      changeFrequency: 'monthly',
      priority: 0.8,
    })
  }

  // The A–Z index itself is served by this app too; list it first.
  return [
    { url: `${SITE_URL}/species`, changeFrequency: 'weekly', priority: 0.9 },
    ...encyclopediaUrls,
  ]
}
