
import sql from '@/lib/db'
import { healthSlugIsGone } from '@/lib/consolidated'

export type SpeciesHealthProblem = {
  slug: string
  problem_name: string
  urgency: 'monitor' | 'urgent' | 'emergency'
  description: string | null
}

const RANK: Record<string, number> = { emergency: 0, urgent: 1, monitor: 2 }

/** Published health guides for one species, most urgent first. */
export async function getSpeciesHealthProblems(fishSlug: string): Promise<SpeciesHealthProblem[]> {
  const rows = await sql<SpeciesHealthProblem[]>`
    SELECT fhc.slug, hp.problem_name, hp.urgency, hp.description
    FROM fish_health_content fhc
    JOIN species s ON fhc.fish_id = s.id
    JOIN health_problems hp ON fhc.problem_id = hp.id
    WHERE s.slug = ${fishSlug} AND fhc.published = true AND hp.published = true
    ORDER BY hp.problem_name
  `
  // Only guides that still live at /fish-health/<slug>: merged pages redirect
  // and retired ones 404, so linking them from the profile wastes crawl budget.
  return rows
    .filter((r) => !healthSlugIsGone(r.slug))
    .sort((a, b) => (RANK[a.urgency] ?? 3) - (RANK[b.urgency] ?? 3))
}
