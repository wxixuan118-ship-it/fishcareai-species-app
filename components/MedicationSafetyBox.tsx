import type { SpeciesBrief } from '@/types/fish-health'
import { medicationSafetyFor, type SafetyRule } from '@/lib/medication-safety'

const LEVEL_BADGE: Record<SafetyRule['level'], { label: string; bg: string; color: string }> = {
  avoid:   { label: 'Avoid',   bg: 'rgba(255, 155, 143, .16)',  color: '#FF9B8F' },
  caution: { label: 'Caution', bg: 'rgba(255, 196, 107, .16)', color: '#FFC46B' },
  safe:    { label: 'Safer',   bg: 'rgba(95, 219, 152, .16)',  color: '#5FDB98' },
}

export default function MedicationSafetyBox({
  species,
  problemSlug,
}: {
  species: SpeciesBrief
  problemSlug: string
}) {
  const profile = medicationSafetyFor(species, problemSlug)

  return (
    <section
      id="medication-safety"
      aria-labelledby="medication-safety-heading"
      style={{
        margin: '26px 0',
        padding: '20px 22px',
        borderRadius: 12,
        border: '1px solid var(--bd)',
        borderLeft: '4px solid #FFC46B',
        background: 'var(--card-bg)',
      }}
    >
      <div
        style={{
          fontSize: '0.72rem',
          fontWeight: 700,
          letterSpacing: '0.07em',
          textTransform: 'uppercase',
          color: '#FFC46B',
          marginBottom: 4,
        }}
      >
        Species Medication Safety · {profile.groupLabel}
      </div>
      <h2 id="medication-safety-heading" style={{ margin: '0 0 8px', fontSize: '1.15rem' }}>
        Salt, Copper &amp; Medication Precautions for {species.common_name}
      </h2>
      <p style={{ margin: '0 0 14px', fontSize: '0.92rem', lineHeight: 1.65 }}>
        {profile.summary}
      </p>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10 }}>
        {profile.rules.map((rule) => {
          const badge = LEVEL_BADGE[rule.level]
          return (
            <li
              key={rule.label}
              style={{
                padding: '10px 12px',
                borderRadius: 8,
                background: 'var(--bg)',
                border: '1px solid var(--bd)',
                fontSize: '0.88rem',
                lineHeight: 1.6,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                <strong>{rule.label}</strong>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '1px 8px',
                    borderRadius: 999,
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    background: badge.bg,
                    color: badge.color,
                  }}
                >
                  {badge.label}
                </span>
              </div>
              <span>{rule.guidance}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
