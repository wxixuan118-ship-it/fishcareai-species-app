import { getAllSpecies } from '@/lib/species'
import { STATIC_SPECIES_CARDS } from '@/lib/static-species'
import SpeciesGrid from '@/components/SpeciesGrid'
import type { Metadata } from 'next'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.fishcareai.com'

const PAGE_TITLE = 'Aquarium Fish Encyclopedia A–Z'
const PAGE_DESCRIPTION = 'Browse 257 freshwater and saltwater fish species profiles. Filter A–Z, find water parameters, tank size, diet, and care difficulty for every species.'
const CANONICAL = `${SITE_URL}/species`

export const metadata: Metadata = {
  title: PAGE_TITLE,
  alternates: { canonical: CANONICAL },
  description: PAGE_DESCRIPTION,
  openGraph: { type: 'website', title: PAGE_TITLE, description: PAGE_DESCRIPTION, url: CANONICAL },
  twitter: { card: 'summary', title: PAGE_TITLE, description: PAGE_DESCRIPTION },
}

// The DB isn't reachable during the platform's Docker build step, so this
// page must render per-request rather than being statically generated.
export const dynamic = 'force-dynamic'

export default async function SpeciesIndexPage() {
  const species = await getAllSpecies()

  // Profiles served as static HTML and absent from the table never reached this
  // page; list the ones the table does not already contain.
  const listed = new Set(species.map((s) => s.slug))
  const staticCards = STATIC_SPECIES_CARDS.filter((card) => !listed.has(card.slug))

  const entries = [
    ...species.map((s) => ({ name: s.common_name, slug: s.slug })),
    ...staticCards.map((c) => ({ name: c.name, slug: c.slug })),
  ]
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Encyclopedia', item: CANONICAL },
    ],
  }
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: CANONICAL,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: entries.length,
      itemListElement: entries.map((e, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: e.name,
        url: `${SITE_URL}/species/${e.slug}`,
      })),
    },
  }

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg,#0B3250 0%,#1B5E8B 65%,#2E84C0 100%)',
        padding: '60px 24px 40px',
        minHeight: 220,
      }}>
        <div style={{ maxWidth: 1180, margin: '0 auto' }}>
          <nav style={{ fontSize: '.78rem', color: 'rgba(255,255,255,.6)', marginBottom: 14, display: 'flex', gap: 6, alignItems: 'center' }}>
            <a href="/" style={{ color: 'rgba(255,255,255,.6)', textDecoration: 'none' }}>Home</a>
            <span style={{ color: 'rgba(255,255,255,.35)' }}>›</span>
            <span style={{ color: 'rgba(255,255,255,.9)' }}>Encyclopedia</span>
          </nav>
          <div style={{
            display: 'inline-block', padding: '3px 11px', borderRadius: 20,
            fontSize: '.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em',
            background: 'rgba(255,255,255,.18)', color: 'rgba(255,255,255,.92)', marginBottom: 10,
          }}>Fish Encyclopedia</div>
          <h1 style={{ color: '#fff', fontSize: 'clamp(1.8rem,4vw,2.8rem)', fontWeight: 800, marginBottom: 10 }}>
            Aquarium Species A–Z
          </h1>
          <p style={{ color: 'rgba(255,255,255,.75)', maxWidth: 560, fontSize: '1rem', margin: 0 }}>
            {species.length + staticCards.length} freshwater and saltwater species profiles — water parameters, tank size, diet, compatibility, and care difficulty.
          </p>
        </div>
      </div>

      {/* A-Z Grid (client component) */}
      {species.length > 0 ? (
        <SpeciesGrid species={species} />
      ) : (
        <div style={{ textAlign: 'center', padding: '80px 24px', color: '#5A7A94' }}>
          <p>No species profiles available yet. Check back soon.</p>
        </div>
      )}

      {/* Profiles that live outside the table */}
      {staticCards.length > 0 && (
        <section className="con" style={{ paddingBottom: 72 }}>
          <h2 style={{ fontSize: '1.15rem', color: '#0F3D5E', margin: '0 0 6px' }}>
            Also in the encyclopedia
          </h2>
          <p style={{ color: '#5A7A94', fontSize: '.9rem', margin: '0 0 18px' }}>
            These profiles are maintained as standalone pages rather than database rows.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 12 }}>
            {staticCards.map((card) => (
              <a
                key={card.slug}
                href={`/species/${card.slug}`}
                style={{
                  display: 'block', padding: '14px 16px', borderRadius: 10,
                  border: '1px solid #D0E4F0', background: '#fff',
                  textDecoration: 'none', color: 'inherit',
                }}
              >
                <strong style={{ display: 'block', color: '#0F3D5E', fontSize: '.95rem' }}>{card.name}</strong>
                <em style={{ display: 'block', color: '#1B5E8B', fontSize: '.82rem', marginTop: 2 }}>{card.scientific}</em>
                <span style={{ display: 'block', color: '#5A7A94', fontSize: '.78rem', marginTop: 4 }}>{card.family}</span>
              </a>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
