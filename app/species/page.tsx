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
      <section className="sp-hero" style={{ minHeight: 220 }}>
        <div className="sp-hero-inner">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <a href="/">Home</a>
            <span>/</span>
            <span style={{ color: 'rgba(255,255,255,.9)' }}>Encyclopedia</span>
          </nav>
          <div className="sp-tag">Fish Encyclopedia</div>
          <h1>Aquarium Species A–Z</h1>
          <p style={{ color: 'rgba(255,255,255,.84)', maxWidth: 600, fontSize: '1.05rem', margin: 0 }}>
            {species.length + staticCards.length} freshwater and saltwater species profiles — water parameters, tank size, diet, compatibility, and care difficulty.
          </p>
        </div>
      </section>

      {/* A-Z Grid (client component) */}
      {species.length > 0 ? (
        <SpeciesGrid species={species} />
      ) : (
        <div style={{ textAlign: 'center', padding: '80px 24px', color: 'var(--mu)' }}>
          <p>No species profiles available yet. Check back soon.</p>
        </div>
      )}

      {/* Profiles that live outside the table */}
      {staticCards.length > 0 && (
        <section className="con" style={{ paddingBottom: 72 }}>
          <h2 style={{ margin: '0 0 6px' }}>
            Also in the encyclopedia
          </h2>
          <p style={{ fontSize: '.95rem', margin: '0 0 18px' }}>
            These profiles are maintained as standalone pages rather than database rows.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 12 }}>
            {staticCards.map((card) => (
              <a
                key={card.slug}
                href={`/species/${card.slug}`}
                className="sp-card-flat"
              >
                <strong style={{ display: 'block', color: 'var(--tx)', fontSize: '.95rem' }}>{card.name}</strong>
                <em style={{ display: 'block', color: 'var(--mu)', fontSize: '.84rem', marginTop: 2 }}>{card.scientific}</em>
                <span style={{ display: 'block', color: 'var(--tx2)', fontSize: '.78rem', marginTop: 4 }}>{card.family}</span>
              </a>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
