'use client'

import type { Urgency } from '@/types/fish-health'
import { fishHealthHref } from '@/lib/consolidated'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fishcareai.com'

interface Props {
  fishName:       string
  fishSlug:       string
  scientificName: string
  problemName:    string
  /** "Neon Tetra Hiding Constantly" — the phrase the title, H1 and headings share */
  subject:        string
  /** Optional editorial H1 override when meta_title / HEALTH_META_OVERRIDES replaces the formula */
  heading?:       string
  urgency:        Urgency
  category:       string
  /** ISO timestamp of the latest content revision */
  updatedAt?:     string | null
  /** Editorial review attribution shown in the hero byline */
  reviewedBy?:    string
  /** Anchor or URL for the sources link in the hero byline */
  sourcesHref?:   string
}

function formatReviewDate(iso?: string | null): { iso: string; label: string } | null {
  if (!iso) return null
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) return null
  return {
    iso: parsed.toISOString(),
    label: parsed.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }),
  }
}

const URGENCY_LABEL: Record<Urgency, string> = {
  monitor:   '🔍 Monitor',
  urgent:    '⚠️ Urgent',
  emergency: '🚨 Emergency',
}

export default function HealthHero({
  fishName,
  fishSlug,
  scientificName,
  problemName,
  subject,
  heading,
  urgency,
  category,
  updatedAt,
  reviewedBy = 'FishCare AI Editorial Team',
  sourcesHref = '#sources',
}: Props) {
  const imgSrc     = `${SITE_URL}/assets/encyclopedia/real/${fishSlug}-wikimedia-real.jpg`
  const fallbackSrc = `${SITE_URL}/assets/encyclopedia/generated-species/${fishSlug}-fishcare-ai-fallback.svg`
  const reviewedDate = formatReviewDate(updatedAt)

  return (
    <section className="sp-hero">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="sp-hero-img"
        src={imgSrc}
        alt={`${subject} — ${fishName} showing signs of ${problemName.toLowerCase()}`}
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
          <a href="/fish-health">Fish Health</a>
          <span>/</span>
          <a href={fishHealthHref(fishSlug)}>{fishName}</a>
          <span>/</span>
          <span style={{ color: 'rgba(255,255,255,.85)' }}>
            {problemName}
          </span>
        </div>

        <div className="sp-tag" style={{ textTransform: 'capitalize' }}>
          {URGENCY_LABEL[urgency]} · {category}
        </div>

        <h1>{heading ?? `${subject}? Causes & Fast Fixes`}</h1>
        <div className="sci-name">{scientificName}</div>

        <div className="sp-meta-row">
          <div className="sp-meta-item">
            🐟 <strong>Species:</strong>&nbsp;{fishName}
          </div>
          <div className="sp-meta-item">
            🔬 <strong>Problem:</strong>&nbsp;{problemName}
          </div>
          <div className="sp-meta-item" style={{ textTransform: 'capitalize' }}>
            📋 <strong>Category:</strong>&nbsp;{category}
          </div>
          <div className="sp-meta-item" style={{ textTransform: 'capitalize' }}>
            ⚡ <strong>Urgency:</strong>&nbsp;{urgency}
          </div>
        </div>

        <div
          className="sp-meta-row"
          style={{
            marginTop: 10,
            paddingTop: 10,
            borderTop: '1px solid rgba(255,255,255,.14)',
            fontSize: '0.8rem',
            color: 'rgba(234,251,255,.82)',
          }}
        >
          <div className="sp-meta-item">
            ✓ <strong>Reviewed by:</strong>&nbsp;
            <a
              href={`${SITE_URL}/editorial-policy/`}
              style={{ color: '#8FF0E2', textDecoration: 'underline' }}
            >
              {reviewedBy}
            </a>
          </div>
          {reviewedDate && (
            <div className="sp-meta-item">
              🗓️ <strong>Updated:</strong>&nbsp;
              <time dateTime={reviewedDate.iso}>{reviewedDate.label}</time>
            </div>
          )}
          <div className="sp-meta-item">
            📚{' '}
            <a
              href={sourcesHref}
              style={{ color: '#8FF0E2', textDecoration: 'underline' }}
            >
              Veterinary &amp; aquaculture sources
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
