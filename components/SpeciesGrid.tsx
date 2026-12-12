'use client'

import { useState } from 'react'

interface SpeciesRow {
  slug: string
  common_name: string
  scientific_name: string
  water_type: string | null
  difficulty_level: string | null
  family: string | null
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

function difficultyBadge(level: string | null) {
  const map: Record<string, { label: string; color: string }> = {
    beginner:     { label: 'Beginner',     color: '#1B7F4B' },
    intermediate: { label: 'Intermediate', color: '#A34A0C' },
    advanced:     { label: 'Advanced',     color: '#C0392B' },
  }
  const d = map[level ?? ''] ?? { label: 'Beginner', color: '#1B7F4B' }
  return (
    <span style={{
      display: 'inline-block', padding: '2px 10px', borderRadius: 20,
      fontSize: '.7rem', fontWeight: 700, color: '#fff',
      background: d.color, letterSpacing: '.03em',
    }}>{d.label}</span>
  )
}

function waterBadge(wtype: string | null) {
  const label = wtype === 'saltwater' ? 'Marine'
    : wtype === 'brackish' ? 'Brackish' : 'Freshwater'
  return (
    <span style={{
      position: 'absolute', top: 10, left: 10,
      background: 'rgba(5,26,44,.85)', color: '#fff',
      fontSize: '.65rem', fontWeight: 700, letterSpacing: '.08em',
      textTransform: 'uppercase', padding: '3px 9px', borderRadius: 50,
    }}>{label}</span>
  )
}

export default function SpeciesGrid({ species }: { species: SpeciesRow[] }) {
  const [active, setActive] = useState('all')

  const letters = Array.from(
    new Set(species.map(s => s.common_name[0].toUpperCase()))
  ).sort()

  const filtered = active === 'all'
    ? species
    : species.filter(s => s.common_name[0].toUpperCase() === active)

  return (
    <>
      {/* A-Z filter */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '20px 24px 0' }}>
        <div className="az-label">
          Species A–Z
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }} role="group" aria-label="Filter by letter">
          {['all', ...letters].map(l => (
            <button
              key={l}
              onClick={() => setActive(l)}
              aria-pressed={active === l}
              className="az-btn"
            >
              {l === 'all' ? 'All' : l}
            </button>
          ))}
        </div>
        <div style={{ marginTop: 10, fontSize: '.8rem', color: 'var(--tx2)' }}>
          {filtered.length} {filtered.length === 1 ? 'species' : 'species'}
        </div>
      </div>

      {/* Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
        gap: 22,
        maxWidth: 1200, margin: '24px auto 70px',
        padding: '0 24px',
      }}>
        {filtered.map((sp, i) => (
          <a
            key={sp.slug}
            href={`/species/${sp.slug}`}
            title={`${sp.common_name} Care Profile`}
            className="sp-card"
          >
            {/* Image placeholder with water type badge */}
            <div style={{ position: 'relative', height: 160, background: 'linear-gradient(135deg,#051A2C,#0B2E4F)', overflow: 'hidden' }}>
              <img
                src={`/assets/encyclopedia/real/${sp.slug}-wikimedia-real.jpg`}
                alt={sp.common_name}
                width={400} height={260}
                // 2026-12-10: the A–Z grid renders 257 cards; only the first
                // rows are above the fold, so the rest load as they scroll in.
                loading={i < 8 ? 'eager' : 'lazy'}
                decoding="async"
                style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
                onError={e => {
                  ;(e.currentTarget as HTMLImageElement).style.display = 'none'
                }}
              />
              {waterBadge(sp.water_type)}
            </div>

            {/* Body */}
            <div style={{ padding: '14px 16px 16px', flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <strong className="sp-card-name">{sp.common_name}</strong>
              <em className="sp-card-sci">{sp.scientific_name}</em>
              {sp.family && (
                <span className="sp-card-fam">Family: {sp.family}</span>
              )}
              <div style={{ marginTop: 8 }}>
                {difficultyBadge(sp.difficulty_level)}
              </div>
            </div>
          </a>
        ))}
      </div>
    </>
  )
}
