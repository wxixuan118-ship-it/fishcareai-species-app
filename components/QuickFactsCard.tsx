import type { Species } from '@/types/species'
import { cleanOrigin } from '@/lib/species-fields'

interface Props {
  species: Species
}

/**
 * The DB stores bare numbers for size and lifespan ("7", "2–4"), so the card
 * rendered "Adult size 7" / "Lifespan 6" with no unit. Values that already
 * carry one (the seed row uses "5–7 cm (2–3 in)") pass through untouched.
 */
function withUnit(raw: string | number | null | undefined, unit: 'cm' | 'years'): string | null {
  if (raw === null || raw === undefined) return null
  const value = String(raw).trim()
  if (!value) return null
  if (/(?:cm|mm|inch(?:es)?|in\b|feet|ft|years?|yrs?|months?)/i.test(value)) return value
  return `${value} ${unit}`
}

const DIFFICULTY_CLASS: Record<string, string> = {
  beginner: 'bgood',
  intermediate: 'bwarn',
  advanced: 'bdng',
}

export default function QuickFactsCard({ species }: Props) {
  const origin = cleanOrigin(species.slug, species.origin)
  const size = withUnit(species.physical?.size_cm, 'cm')
  const lifespan = withUnit(species.physical?.lifespan_years, 'years')
  const diffClass = species.difficulty_level ? DIFFICULTY_CLASS[species.difficulty_level] : 'bgood'
  const diffLabel = species.difficulty_level
    ? species.difficulty_level.charAt(0).toUpperCase() + species.difficulty_level.slice(1)
    : '—'

  return (
    <div className="qf-card">
      <div className="qf-head">Quick Facts</div>
      <table className="qf-table">
        <tbody>
          <tr>
            <td>Scientific name</td>
            <td><em>{species.scientific_name}</em></td>
          </tr>
          <tr>
            <td>Common name</td>
            <td>{species.common_name}</td>
          </tr>
          {species.family && (
            <tr>
              <td>Family</td>
              <td>{species.family}</td>
            </tr>
          )}
          {species.genus && (
            <tr>
              <td>Genus</td>
              <td><em>{species.genus}</em></td>
            </tr>
          )}
          {origin && (
            <tr>
              <td>Origin</td>
              <td>{origin}</td>
            </tr>
          )}
          {size && (
            <tr>
              <td>Adult size</td>
              <td>{size}</td>
            </tr>
          )}
          {lifespan && (
            <tr>
              <td>Lifespan</td>
              <td>{lifespan}</td>
            </tr>
          )}
          {species.water_type && (
            <tr>
              <td>Water type</td>
              <td style={{ textTransform: 'capitalize' }}>{species.water_type}</td>
            </tr>
          )}
          {species.environment?.temp_min_c != null && (
            <tr>
              <td>Temperature</td>
              <td>{species.environment.temp_min_c}–{species.environment.temp_max_c}°C</td>
            </tr>
          )}
          {species.environment?.ph_min != null && (
            <tr>
              <td>pH range</td>
              <td>{species.environment.ph_min}–{species.environment.ph_max}</td>
            </tr>
          )}
          {species.environment?.min_tank_liters != null && (
            <tr>
              <td>Min. tank size</td>
              <td>{species.environment.min_tank_liters}L ({Math.round(species.environment.min_tank_liters * 0.264)} gal)</td>
            </tr>
          )}
          {species.behavior?.temperament && (
            <tr>
              <td>Temperament</td>
              <td>{species.behavior.temperament}</td>
            </tr>
          )}
          <tr>
            <td>Care level</td>
            <td><span className={`bdg ${diffClass}`}>{diffLabel}</span></td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
