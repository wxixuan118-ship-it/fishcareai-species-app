import { notFound, permanentRedirect } from 'next/navigation'
import { getSpeciesBySlug } from '@/lib/species'

// 2026-11-30: the care-guide blocks now render inside the species profile, so
// this URL has no content of its own. It existed for every species but 404'd
// unless a species_guides row was published, which made it a dead branch of the
// site. Everything it used to show lives at /species/<slug>; consolidate there
// instead of maintaining two URLs with the same text.
export const dynamic = 'force-dynamic'

export default async function SpeciesCareGuideRedirect(
  { params }: { params: { slug: string } }
) {
  const species = await getSpeciesBySlug(params.slug)
  if (!species) notFound()
  permanentRedirect(`/species/${species.slug}`)
}
