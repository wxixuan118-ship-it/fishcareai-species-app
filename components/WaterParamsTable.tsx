import type { SpeciesEnvironment } from '@/types/species'
import { formatHardness } from '@/lib/species-fields'

interface Props {
  env: SpeciesEnvironment
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

export default function WaterParamsTable({ env }: Props) {
  const hardness = formatHardness(env.hardness_dgh)
  const hasTemp = isNum(env.temp_min_c) && isNum(env.temp_max_c)
  const hasPh = isNum(env.ph_min) && isNum(env.ph_max)
  const hasTank = isNum(env.min_tank_liters)

  // Rows used to render unconditionally, so a partial environment object produced
  // "–°C (NaN–NaN°F)", " ppm" and "L (NaN gal)" on the page. Print only the
  // parameters the row actually carries.
  const rows: { label: string; value: React.ReactNode; note: string }[] = []

  if (hasTemp) {
    rows.push({
      label: 'Temperature',
      value: `${env.temp_min_c}–${env.temp_max_c}°C (${Math.round(env.temp_min_c * 9 / 5 + 32)}–${Math.round(env.temp_max_c * 9 / 5 + 32)}°F)`,
      note: 'Use a reliable adjustable heater',
    })
  }
  if (hasPh) {
    rows.push({ label: 'pH', value: `${env.ph_min}–${env.ph_max}`, note: 'Avoid sudden swings' })
  }
  if (hardness) {
    rows.push({
      label: hardness.isKh ? 'Hardness (KH)' : 'Hardness (GH)',
      value: hardness.value,
      note: hardness.note,
    })
  }
  if (isNum(env.ammonia_ppm)) {
    rows.push({
      label: 'Ammonia',
      value: `${env.ammonia_ppm} ppm`,
      note: 'Any detectable ammonia signals a problem',
    })
  }
  if (isNum(env.nitrite_ppm)) {
    rows.push({ label: 'Nitrite', value: `${env.nitrite_ppm} ppm`, note: 'Toxic even at low levels' })
  }
  if (isNum(env.nitrate_ppm_max)) {
    rows.push({
      label: 'Nitrate',
      value: `<${env.nitrate_ppm_max} ppm`,
      note: 'Manage through regular partial water changes',
    })
  }
  if (hasTank) {
    rows.push({
      label: 'Min. tank',
      value: `${env.min_tank_liters}L (${Math.round(env.min_tank_liters * 0.264)} gal)`,
      note: 'Larger tanks are easier to keep stable',
    })
  }

  if (rows.length === 0) return null

  return (
    <table className="ptbl">
      <thead>
        <tr>
          <th>Parameter</th>
          <th>Ideal Range</th>
          <th>Notes</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label}>
            <td>{row.label}</td>
            <td>{row.value}</td>
            <td>{row.note}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
