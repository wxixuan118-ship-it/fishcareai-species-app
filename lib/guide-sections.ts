import type { SpeciesGuide } from '@/types/species'

/**
 * Which care-guide blocks a row actually carries. The species page renders the
 * guide inline, so a block that has no data must disappear from both the article
 * and the contents list — otherwise we are back to headings with nothing under
 * them.
 */

const filled = (obj: Record<string, unknown> | null | undefined): boolean => {
  if (!obj) return false
  return Object.values(obj).some((value) => {
    if (Array.isArray(value)) return value.length > 0
    if (typeof value === 'string') return value.trim().length > 0
    return value !== null && value !== undefined
  })
}

export const hasTankSetup   = (g: SpeciesGuide) => filled(g.tank_setup as unknown as Record<string, unknown>)
export const hasFeeding     = (g: SpeciesGuide) => filled(g.feeding_guide as unknown as Record<string, unknown>)
export const hasTankMates   = (g: SpeciesGuide) => filled(g.tank_mates as unknown as Record<string, unknown>)
export const hasDiseases    = (g: SpeciesGuide) => (g.common_diseases?.length ?? 0) > 0
export const hasBreeding    = (g: SpeciesGuide) => filled(g.breeding as unknown as Record<string, unknown>)
export const hasMaintenance = (g: SpeciesGuide) => Boolean(g.maintenance_schedule?.trim())
export const hasMistakes    = (g: SpeciesGuide) => (g.common_mistakes?.length ?? 0) > 0
export const hasFaq         = (g: SpeciesGuide) => (g.faq?.length ?? 0) > 0

export interface GuideTocItem { id: string; label: string }

/** Contents entries for the blocks the row carries, in render order. */
export function guideTocItems(g: SpeciesGuide): GuideTocItem[] {
  return [
    hasTankSetup(g) && { id: 'tank-setup', label: 'Tank Setup' },
    hasFeeding(g) && { id: 'feeding', label: 'Feeding' },
    hasTankMates(g) && { id: 'tank-mates', label: 'Tank Mates' },
    hasDiseases(g) && { id: 'diseases', label: 'Common Diseases' },
    hasBreeding(g) && { id: 'breeding', label: 'Breeding' },
    hasMaintenance(g) && { id: 'maintenance', label: 'Maintenance' },
    hasMistakes(g) && { id: 'mistakes', label: 'Common Mistakes' },
    hasFaq(g) && { id: 'faq', label: 'FAQ' },
  ].filter((item): item is GuideTocItem => Boolean(item))
}

/** JSON-LD FAQPage node, or null when the row has no questions. */
export function faqSchemaFor(g: SpeciesGuide) {
  if (!hasFaq(g)) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: g.faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }
}
