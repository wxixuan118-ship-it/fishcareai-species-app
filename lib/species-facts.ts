import type { SpeciesBrief } from '@/types/fish-health'

export type FactRow = { label: string; value: string }

const n = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)

/**
 * 2026-11-30: the species table already carries size, lifespan and the water
 * range the fish is kept in. Rendering those numbers on every symptom page is
 * the cheapest way to give 7,400 template pages something that is true of one
 * species and no other — no writing, no model, no hallucination risk.
 */
export function speciesFacts(species: Pick<SpeciesBrief, 'physical' | 'environment'>): FactRow[] {
  const p = (species.physical ?? {}) as unknown as Record<string, unknown>
  const e = (species.environment ?? {}) as unknown as Record<string, unknown>
  const rows: FactRow[] = []

  const size = typeof p.size_cm === 'string' ? p.size_cm.trim() : ''
  if (size) rows.push({ label: 'Adult size', value: size })

  const lifespan = typeof p.lifespan_years === 'string' ? p.lifespan_years.trim() : ''
  if (lifespan) rows.push({ label: 'Lifespan', value: lifespan })

  const tMin = n(e.temp_min_c)
  const tMax = n(e.temp_max_c)
  if (tMin !== null && tMax !== null) {
    rows.push({ label: 'Temperature', value: `${tMin}–${tMax} °C` })
  }

  const phMin = n(e.ph_min)
  const phMax = n(e.ph_max)
  if (phMin !== null && phMax !== null) {
    rows.push({ label: 'pH', value: `${phMin}–${phMax}` })
  }

  const gh = typeof e.hardness_dgh === 'string' ? e.hardness_dgh.trim() : ''
  if (gh) rows.push({ label: 'Hardness', value: gh })

  const tank = n(e.min_tank_liters)
  if (tank !== null) rows.push({ label: 'Minimum tank', value: `${tank} L` })

  const nitrate = n(e.nitrate_ppm_max)
  if (nitrate !== null) rows.push({ label: 'Nitrate ceiling', value: `${nitrate} ppm` })

  return rows
}

/** The one-line water target this species is judged against. */
export function waterTarget(species: Pick<SpeciesBrief, 'environment'>): string | null {
  const e = (species.environment ?? {}) as unknown as Record<string, unknown>
  const tMin = n(e.temp_min_c)
  const tMax = n(e.temp_max_c)
  const nitrate = n(e.nitrate_ppm_max)
  const parts: string[] = ['ammonia 0', 'nitrite 0']
  if (nitrate !== null) parts.push(`nitrate under ${nitrate} ppm`)
  if (tMin !== null && tMax !== null) parts.push(`${tMin}–${tMax} °C`)
  return parts.length > 2 ? parts.join(' · ') : null
}