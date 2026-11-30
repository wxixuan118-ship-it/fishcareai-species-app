import type { SpeciesBrief } from '@/types/fish-health'
import { speciesFacts, waterTarget } from '@/lib/species-facts'

/**
 * Rendered on pages that still use the legacy template: the numbers are per
 * species, so the page is no longer just a swapped-in fish name.
 */
export default function SpeciesFacts({ species, fishName }: { species: SpeciesBrief; fishName: string }) {
  const rows = speciesFacts(species)
  const target = waterTarget(species)
  if (!rows.length && !target) return null

  return (
    <section style={{ margin: '24px 0 8px' }}>
      <h2 id="species-facts">{fishName} at a glance</h2>
      {rows.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: 640, fontSize: '0.92rem' }}>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th style={{ textAlign: 'left', padding: '7px 10px', borderBottom: '1px solid var(--bd)', fontWeight: 600, width: '45%' }}>{row.label}</th>
                  <td style={{ padding: '7px 10px', borderBottom: '1px solid var(--bd)' }}>{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {target && (
        <p style={{ marginTop: 12, fontSize: '0.92rem' }}>
          <strong>Water targets for this species:</strong> {target}. A symptom that appears outside these numbers is usually a husbandry problem before it is a disease — test the water before treating the fish.
        </p>
      )}
    </section>
  )
}
