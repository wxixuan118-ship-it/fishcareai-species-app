import sql from './db'
import { applySpeciesCorrections } from './species-corrections'
import { ALIAS_SPECIES_SLUGS } from './consolidated'
import { cleanRow } from './stray-cjk'

// Duplicate species rows that 301 to another slug (consolidated.ts): never
// listed or linked, so they are excluded in SQL.
const ALIASES = ALIAS_SPECIES_SLUGS as string[]
import type { Species, SpeciesGuide } from '@/types/species'

export async function getSpeciesBySlug(slug: string): Promise<Species | null> {
  const rows = await sql<Species[]>`
    SELECT * FROM species WHERE slug = ${slug} AND published = true LIMIT 1
  `
  return rows[0] ? applySpeciesCorrections(cleanRow(rows[0])) : null
}

/**
 * Fallback for the "Related species" block. Most rows ship with an empty
 * related_species array, which used to leave the page with a dangling heading
 * and no internal links at all. Same-genus species first, then the rest of the
 * family, so every profile links into its own cluster.
 */
export async function getRelatedSpeciesByTaxonomy(
  species: Pick<Species, 'slug' | 'family' | 'genus'>,
  limit = 5
): Promise<string[]> {
  if (!species.family && !species.genus) return []
  const rows = await sql<{ slug: string }[]>`
    SELECT slug FROM species
    WHERE published = true
      AND slug <> ${species.slug}
      AND slug <> ALL(${ALIASES})
      AND (genus = ${species.genus} OR family = ${species.family})
    ORDER BY (genus = ${species.genus}) DESC NULLS LAST, common_name
    LIMIT ${limit}
  `
  return rows.map((r) => r.slug)
}

/** The published care-guide row rendered inline on the species profile, if any. */
export async function getPublishedGuide(speciesId: Species['id']): Promise<SpeciesGuide | null> {
  const rows = await sql<SpeciesGuide[]>`
    SELECT * FROM species_guides WHERE species_id = ${speciesId} AND published = true LIMIT 1
  `
  return rows[0] ? cleanRow(rows[0]) : null
}

export async function hasPublishedGuide(speciesId: Species['id']): Promise<boolean> {
  const rows = await sql<{ one: number }[]>`
    SELECT 1 AS one FROM species_guides WHERE species_id = ${speciesId} AND published = true LIMIT 1
  `
  return rows.length > 0
}

type SpeciesSummary = Pick<
  Species,
  'slug' | 'common_name' | 'scientific_name' | 'water_type' | 'difficulty_level' | 'family'
>

export async function getAllSpecies(): Promise<SpeciesSummary[]> {
  const rows = await sql<SpeciesSummary[]>`
    SELECT slug, common_name, scientific_name, water_type, difficulty_level, family
    FROM species WHERE published = true AND slug <> ALL(${ALIASES}) ORDER BY common_name
  `
  return rows.map(applySpeciesCorrections)
}

export async function getAllSpeciesSlugs(): Promise<string[]> {
  const rows = await sql<{ slug: string }[]>`
    SELECT slug FROM species WHERE published = true AND slug <> ALL(${ALIASES}) ORDER BY common_name
  `
  return rows.map(r => r.slug)
}

