'use client'

import type { Species } from '@/types/species'
import { cleanOrigin, shortOrigin } from '@/lib/species-fields'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fishcareai.com'

interface Props {
  species: Species
}

/**
 * The species table stores bare numbers ("20-25", "10"). Print them with the
 * unit the schema documents so a page never shows a size without one.
 */
function withUnit(value: string | undefined | null, unit: string): string {
  const v = String(value ?? '').trim()
  if (!v) return ''
  return /[a-zA-Z]/.test(v) ? v : v + ' ' + unit
}

const DIFFICULTY_LABEL: Record<string, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

const WATER_TYPE_LABEL: Record<string, string> = {
  freshwater: 'Freshwater',
  saltwater: 'Saltwater',
  brackish: 'Brackish',
}

export default function SpeciesHero({ species }: Props) {
  const imgSrc = `/assets/encyclopedia/real/${species.slug}-wikimedia-real.jpg`
  const fallbackSrc = `/assets/encyclopedia/generated-species/${species.slug}-fishcare-ai-fallback.svg`

  const origin     = shortOrigin(cleanOrigin(species.slug, species.origin))
  const waterLabel = species.water_type ? WATER_TYPE_LABEL[species.water_type] : 'Freshwater'
  const diffLabel  = species.difficulty_level ? DIFFICULTY_LABEL[species.difficulty_level] : ''

  return (
    <section className="sp-hero">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="sp-hero-img"
        src={imgSrc}
        alt={`${species.common_name} (${species.scientific_name}) in aquarium`}
        onError={(e) => {
          const img = e.currentTarget
          if (img.src !== fallbackSrc) img.src = fallbackSrc
        }}
        width={1280}
        height={340}
      />
      <div className="sp-hero-overlay" />
      <div className="sp-hero-inner">
        <div className="breadcrumb">
          <a href={SITE_URL}>Home</a>
          <span>/</span>
          <a href={`${SITE_URL}/species`}>Encyclopedia</a>
          <span>/</span>
          <span style={{ color: 'rgba(255,255,255,.85)' }}>{species.common_name}</span>
        </div>

        <div className="sp-tag">
          🌿 {waterLabel} · {origin ?? 'Tropical'}
        </div>

        <h1>{species.common_name}</h1>
        <div className="sci-name">
          {species.scientific_name}
          {species.family ? ` — ${species.family}` : ''}
        </div>

        <div className="sp-meta-row">
          {origin && (
            <div className="sp-meta-item">
              🏠 <strong>Origin:</strong>&nbsp;{origin}
            </div>
          )}
          {species.physical?.size_cm && (
            <div className="sp-meta-item">
              📏 <strong>Size:</strong>&nbsp;{withUnit(species.physical.size_cm, 'cm')}
            </div>
          )}
          {species.physical?.lifespan_years && (
            <div className="sp-meta-item">
              ⏳ <strong>Lifespan:</strong>&nbsp;{withUnit(species.physical.lifespan_years, 'years')}
            </div>
          )}
          {diffLabel && (
            <div className="sp-meta-item">
              ⭐ <strong>Care level:</strong>&nbsp;{diffLabel}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
