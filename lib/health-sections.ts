// 2026-11-30: long-form section blocks for the rewritten fish-health pages.
//
// The first 28 rewrites use a fixed editorial structure (short answer → baseline
// → tank check → causes → branches → differentials → timeline → thresholds →
// FAQ → disclaimer → references). Rather than adding a dozen columns, the whole
// body is stored as one JSONB array of blocks, rendered by HealthSections.
//
// Rows without `sections` keep rendering the legacy template, so the change is
// per-page and reversible.

export type SectionBlock =
  | { type: 'h2'; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'note'; variant: 'info' | 'warn' | 'ok'; text: string[] }
  | { type: 'faq'; items: { q: string; a: string }[] }
  | { type: 'refs'; items: { label: string; url?: string }[] }

export function isSectionBlockArray(value: unknown): value is SectionBlock[] {
  return Array.isArray(value) && value.every((b) => b && typeof b === 'object' && typeof (b as { type?: unknown }).type === 'string')
}
