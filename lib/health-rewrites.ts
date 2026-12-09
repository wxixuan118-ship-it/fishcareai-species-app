import { readdir, readFile } from 'node:fs/promises'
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

const DATE = /^\d{4}-\d{2}-\d{2}$/
let updatedIndex: Promise<Map<string, Date>> | null = null

/**
 * slug → `updated` date of every rewrite file, for the sitemap's lastmod.
 * 2026-12-10: the sitemap took lastmod from the DB row only, so the ~800
 * rewritten pages still said 2026-09-19 and gave Google no reason to recrawl.
 * The files ship inside the image and never change while the process runs,
 * so they are read once.
 */
export function rewriteUpdatedDates(): Promise<Map<string, Date>> {
  updatedIndex ??= (async () => {
    const map = new Map<string, Date>()
    let files: string[]
    try {
      files = (await readdir(DIR)).filter((f) => f.endsWith('.json'))
    } catch {
      return map
    }
    await Promise.all(
      files.map(async (file) => {
        try {
          const data = JSON.parse(await readFile(join(DIR, file), 'utf8')) as Partial<HealthRewrite>
          // Same acceptance rule as getHealthRewrite(), so only pages that
          // actually render the rewrite get its date.
          if (data.slug + '.json' !== file || !isSectionBlockArray(data.sections) || data.sections.length === 0) return
          if (typeof data.updated !== 'string' || !DATE.test(data.updated)) return
          map.set(data.slug as string, new Date(data.updated + 'T00:00:00Z'))
        } catch {
          // An unreadable file is skipped here, as getHealthRewrite() skips it.
        }
      }),
    )
    return map
  })()
  return updatedIndex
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
