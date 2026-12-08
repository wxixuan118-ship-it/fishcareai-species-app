import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { isSectionBlockArray, type SectionBlock } from '@/lib/health-sections'
import type { FishHealthContent } from '@/types/fish-health'

/**
 * 2026-12-08: hand-written bodies for legacy fish-health pages, kept in the repo
 * as content/health-rewrites/<slug>.json instead of the database, so each page
 * is versioned, reviewable and revertible on its own (same idea as
 * content/species-guides). A file replaces the templated body with its own
 * SectionBlock[] and, optionally, the intro, title and description.
 *
 *   { "slug": "...", "updated": "2026-12-08", "intro": "...",
 *     "meta_title": "...", "meta_description": "...", "sections": [ ... ] }
 *
 * The Dockerfile copies content/ into the runtime image.
 */
export type HealthRewrite = {
  slug: string
  updated: string
  intro?: string
  meta_title?: string
  meta_description?: string
  sections: SectionBlock[]
}

const DIR = join(process.cwd(), 'content', 'health-rewrites')
const SAFE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export async function getHealthRewrite(slug: string): Promise<HealthRewrite | null> {
  if (!SAFE.test(slug)) return null
  try {
    const data = JSON.parse(await readFile(join(DIR, slug + '.json'), 'utf8')) as Partial<HealthRewrite>
    if (data.slug !== slug || !isSectionBlockArray(data.sections) || data.sections.length === 0) return null
    return data as HealthRewrite
  } catch {
    return null
  }
}

/** The DB row with the rewrite's body and text fields laid over it. */
export function withRewrite(content: FishHealthContent, rw: HealthRewrite | null): FishHealthContent {
  if (!rw) return content
  return {
    ...content,
    sections: rw.sections,
    intro: rw.intro ?? content.intro,
    meta_title: rw.meta_title ?? content.meta_title,
    meta_description: rw.meta_description ?? content.meta_description,
    updated_at: rw.updated ? new Date(rw.updated + 'T00:00:00Z').toISOString() : content.updated_at,
  }
}

/** FAQ items from the faq blocks of a block body, for the FAQPage schema. */
export function faqFromSections(sections: SectionBlock[] | null | undefined): { q: string; a: string }[] {
  return (sections ?? []).flatMap((b) => (b.type === 'faq' ? b.items : []))
}
